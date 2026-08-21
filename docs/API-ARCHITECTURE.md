# API Architecture — RS Digital ERP

## 1. API Design Philosophy

| Principle | Standard |
|-----------|----------|
| Style | RESTful JSON over HTTPS |
| Versioning | URI prefix `/api/v1/` |
| Validation | Zod schemas from `@rs-digital/shared` |
| Auth | Bearer JWT in `Authorization` header |
| Refresh | httpOnly cookie `refresh_token` |
| Errors | Consistent envelope (see Section 4) |
| Pagination | Cursor-based for large lists; offset for admin tables |
| Filtering | Query params with whitelisted fields |
| Documentation | OpenAPI 3.1 via `@nestjs/swagger` |

---

## 2. Base URL Structure

```
Production:  https://api.rsdigitalinstitute.com/api/v1
Staging:     https://api-staging.rsdigitalinstitute.com/api/v1
Local:       http://localhost:4000/api/v1
```

### Route Naming Convention

```
/api/v1/{resource}                    # Collection
/api/v1/{resource}/{id}               # Single resource
/api/v1/{resource}/{id}/{sub-resource} # Nested
```

- Resources: **plural nouns**, kebab-case (`fee-invoices`, `academic-years`)
- Actions beyond CRUD: POST to sub-resource (`/students/{id}/promote`)

---

## 3. Module Route Map

### 3.1 Authentication

| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| POST | `/auth/login` | Login with email/password | Public |
| POST | `/auth/refresh` | Refresh access token | Cookie |
| POST | `/auth/logout` | Revoke refresh token | Auth |
| POST | `/auth/forgot-password` | Send reset email | Public |
| POST | `/auth/reset-password` | Reset with token | Public |
| GET | `/auth/me` | Current user + permissions | Auth |

### 3.2 CMS & Settings (Super Admin)

| Method | Route | Description |
|--------|-------|-------------|
| GET/PUT | `/cms/settings` | Site settings (grouped) |
| GET/POST | `/cms/pages` | CMS pages list/create |
| GET/PUT/DELETE | `/cms/pages/{slug}` | Page CRUD |
| GET/PUT | `/cms/menus/{location}` | Menu by location |
| GET/PUT | `/cms/email-templates/{slug}` | Email templates |
| GET/PUT | `/cms/pdf-templates/{slug}` | PDF templates |
| GET/PUT | `/cms/feature-flags` | Feature toggles |

### 3.3 RBAC

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/roles` | List roles |
| POST | `/roles` | Create custom role |
| PUT | `/roles/{id}/permissions` | Update role permissions |
| GET | `/permissions` | All permissions (grouped by module) |

### 3.4 Domain Modules (Pattern)

Every domain module follows the same REST pattern:

```
GET    /{resource}              → list (paginated, filtered)
POST   /{resource}              → create
GET    /{resource}/{id}         → get by id
PUT    /{resource}/{id}         → full update
PATCH  /{resource}/{id}         → partial update
DELETE /{resource}/{id}         → soft delete
POST   /{resource}/bulk         → bulk operations
GET    /{resource}/export       → CSV/PDF export
```

**Domain routes** (representative):

```
/students, /staff, /classes, /sections, /subjects
/attendance/sessions, /attendance/records
/exams, /exams/{id}/marks
/fee-structures, /fee-invoices, /fee-payments
/books, /book-issues
/assets, /stock-items
/transport/routes, /hostel/rooms
/notices, /announcements
/notifications
/reports/{type}
/audit-logs
```

---

## 4. Response Envelope

### Success Response

```json
{
  "success": true,
  "data": { },
  "meta": {
    "timestamp": "2026-08-06T12:00:00.000Z",
    "requestId": "req_abc123"
  }
}
```

### Paginated Response

```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8,
    "hasNext": true,
    "hasPrev": false
  },
  "meta": { "timestamp": "...", "requestId": "..." }
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      { "field": "email", "message": "Invalid email format" }
    ]
  },
  "meta": { "timestamp": "...", "requestId": "..." }
}
```

### Standard Error Codes

| HTTP | Code | When |
|------|------|------|
| 400 | `VALIDATION_ERROR` | Zod validation failure |
| 401 | `UNAUTHORIZED` | Missing/invalid token |
| 401 | `TOKEN_EXPIRED` | Access token expired |
| 403 | `FORBIDDEN` | Insufficient permissions |
| 404 | `NOT_FOUND` | Resource not found |
| 409 | `CONFLICT` | Duplicate entry |
| 422 | `BUSINESS_RULE_VIOLATION` | Domain rule failed |
| 429 | `RATE_LIMITED` | Too many requests |
| 500 | `INTERNAL_ERROR` | Unhandled server error |

---

## 5. Request Validation Flow

```
HTTP Request
     │
     ▼
┌─────────────────┐
│ Global Middleware│  RequestId, RateLimit, CORS
└────────┬────────┘
         ▼
┌─────────────────┐
│ JwtAuthGuard    │  (skip @Public routes)
└────────┬────────┘
         ▼
┌─────────────────┐
│ PermissionsGuard│  @RequirePermissions('students.create')
└────────┬────────┘
         ▼
┌─────────────────┐
│ ZodValidationPipe│  Validates body/query/params against shared schema
└────────┬────────┘
         ▼
    Controller → Service → Prisma
```

### Shared Schema Example (packages/shared)

Schemas live in `@rs-digital/shared` — single source for frontend forms and backend validation:

```
packages/shared/src/schemas/
├── auth.schema.ts
├── student.schema.ts
├── fee.schema.ts
└── cms.schema.ts
```

---

## 6. NestJS Module Internal Structure

Each domain module:

```
modules/students/
├── students.module.ts
├── students.controller.ts
├── students.service.ts
├── students.repository.ts       # Prisma queries isolated here
├── dto/                         # Re-exports from shared (optional local extensions)
├── events/
│   └── student-created.event.ts
└── listeners/
    └── student-created.listener.ts  # Audit, notifications
```

### Controller Pattern

- Thin controllers: delegate to service
- Decorators: `@RequirePermissions()`, `@AuditAction()`, `@ApiTags()`
- No business logic in controllers

### Service Pattern

- Business rules and orchestration
- Emit domain events for cross-module side effects
- Transaction boundaries via `prisma.$transaction()`

### Repository Pattern

- All Prisma queries in repository class
- Services never import PrismaService directly
- Enables unit testing with mock repositories

---

## 7. Authentication Details

### Access Token Payload

```json
{
  "sub": "user-uuid",
  "email": "admin@rsdigital.com",
  "instituteId": "inst-uuid",
  "branchId": "branch-uuid",
  "roles": ["SUPER_ADMIN"],
  "iat": 1690000000,
  "exp": 1690000900
}
```

### Token Lifetimes

| Token | Lifetime | Storage |
|-------|----------|---------|
| Access | 15 minutes | Memory (Zustand) |
| Refresh | 7 days | httpOnly, Secure, SameSite=Strict cookie |

### Refresh Rotation

1. Client sends refresh cookie to `/auth/refresh`
2. Server validates, revokes old token, issues new pair
3. Reuse of revoked token → revoke all user sessions (security breach detection)

---

## 8. Permission Enforcement

### Decorator Usage

```typescript
@RequirePermissions('students.create')
@Post()
create(@Body() dto: CreateStudentDto) { ... }
```

### Permission Check Logic

1. Load user permissions from Redis cache
2. Cache miss → query `role_permissions` join
3. Super Admin bypasses all checks
4. Wildcard support: `students.*` grants all student actions

---

## 9. File Upload API

```
POST /api/v1/uploads
Content-Type: multipart/form-data

Fields:
  file: Binary
  folder: string        # "students/photos", "documents", "cms"
  resourceType: string  # "image", "raw", "auto"

Response:
{
  "success": true,
  "data": {
    "publicId": "rs-digital/students/abc123",
    "url": "https://res.cloudinary.com/.../abc123.jpg",
    "format": "jpg",
    "bytes": 245000
  }
}
```

Validation: max 10MB images, 25MB documents; allowed MIME whitelist.

---

## 10. WebSocket Events

Gateway namespace: `/realtime`

| Event | Direction | Payload |
|-------|-----------|---------|
| `connect` | Client→Server | JWT in auth handshake |
| `notification` | Server→Client | `{ id, title, body, type, link }` |
| `attendance:update` | Server→Client | `{ classId, records[] }` |
| `announcement` | Server→Client | `{ title, message, priority }` |
| `fee:paid` | Server→Client | `{ invoiceId, amount, receiptUrl }` |

Room joining requires server-side permission verification.

---

## 11. Rate Limiting

| Route Group | Limit |
|-------------|-------|
| `/auth/login` | 5 req/min per IP |
| `/auth/forgot-password` | 3 req/min per IP |
| General API | 100 req/min per user |
| File upload | 10 req/min per user |
| Export/report | 5 req/min per user |

Implementation: `@nestjs/throttler` + Redis store.

---

## 12. API Versioning Strategy

- **v1**: Current; all routes under `/api/v1`
- Breaking changes → new version `/api/v2`; v1 maintained for 6 months
- Non-breaking additions (new fields, new endpoints) stay in v1
- Deprecation header: `Sunset: Sat, 01 Feb 2027 00:00:00 GMT`

---

## 13. Health & Monitoring Endpoints

| Route | Purpose |
|-------|---------|
| `GET /health` | Liveness |
| `GET /health/ready` | Readiness (DB + Redis connected) |
| `GET /api/docs` | Swagger UI |
| `GET /metrics` | Prometheus metrics (production) |

---

## 14. Cross-Module Event Bus

Domain events decouple modules:

| Event | Listeners |
|-------|-----------|
| `student.enrolled` | Generate ID card, create fee invoice, send welcome email |
| `fee.payment.received` | Generate receipt PDF, send notification |
| `exam.marks.published` | Notify students/parents, update report card |
| `book.issued` | Update availability, set due date reminder |
| `attendance.marked` | Update summary, notify absent students' parents |

Events processed synchronously in Phase 1; Bull queue (Redis) for async in Phase 2.
