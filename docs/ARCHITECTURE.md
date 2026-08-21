# Enterprise Architecture — RS Digital ERP

## 1. Executive Summary

This document defines the production architecture for **RS Digital Library & Computer Institute ERP** — a monorepo, multi-tenant-ready institute management platform where **Super Admin controls all content, configuration, and feature toggles without code changes**.

### Core Principles

| Principle | Implementation |
|-----------|----------------|
| CMS-first | All labels, pages, menus, email templates, PDF templates, and module settings stored in MySQL |
| Zero post-deploy code edits | Feature flags, RBAC permissions, branding, and content managed via Super Admin |
| Single source of truth | MySQL via Prisma; Redis for cache/session; Cloudinary for media |
| Reusable by design | Shared UI package, shared Zod schemas, domain-driven NestJS modules |
| Responsive everywhere | Mobile-first Tailwind; breakpoint-aware layout system |
| Enterprise security | JWT + refresh rotation, RBAC, audit logs, rate limiting, input validation |

---

## 2. High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           CLIENTS                                        │
│   Browser (Desktop/Tablet/Mobile)  │  Future: Mobile App (API consumer) │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │ HTTPS
                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                     CDN / Reverse Proxy (Nginx)                          │
│              Static assets │ SSL termination │ Rate limiting             │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │
          ┌─────────────────────┴─────────────────────┐
          ▼                                           ▼
┌──────────────────────┐                 ┌──────────────────────┐
│   apps/web           │                 │   apps/api           │
│   Next.js 15         │◄── REST/WS ────►│   NestJS             │
│   App Router         │                 │   Modular monolith   │
│   SSR + RSC          │                 │   Socket.io gateway  │
└──────────────────────┘                 └──────────┬───────────┘
                                                    │
                    ┌───────────────────────────────┼───────────────────────┐
                    ▼                               ▼                       ▼
            ┌──────────────┐              ┌──────────────┐         ┌──────────────┐
            │   MySQL 8    │              │   Redis 7    │         │  Cloudinary  │
            │   Primary DB │              │ Cache/Queue  │         │ Media Storage│
            └──────────────┘              └──────────────┘         └──────────────┘
                                                    │
                                                    ▼
                                           ┌──────────────┐
                                           │  Nodemailer  │
                                           │  SMTP        │
                                           └──────────────┘
```

### Deployment Model (Phase 1)

- **Modular monolith** — single NestJS API deployable as one service; domains separated by NestJS modules for future extraction
- **Separate Next.js frontend** — independent build/deploy; communicates via typed API client
- **Docker Compose** for local dev; production via container orchestration (Docker Swarm / Kubernetes-ready)

---

## 3. Monorepo Folder Structure

```
RS-Digital-ERP/
│
├── apps/
│   ├── web/                              # Next.js Frontend
│   │   ├── public/
│   │   │   ├── fonts/
│   │   │   └── assets/                   # Static only; CMS media via Cloudinary
│   │   ├── src/
│   │   │   ├── app/                      # App Router
│   │   │   │   ├── (public)/             # Unauthenticated routes
│   │   │   │   │   ├── page.tsx          # Landing
│   │   │   │   │   ├── login/
│   │   │   │   │   ├── register/
│   │   │   │   │   └── [slug]/           # CMS dynamic pages
│   │   │   │   ├── (dashboard)/          # Authenticated shell
│   │   │   │   │   ├── layout.tsx        # Role-aware dashboard layout
│   │   │   │   │   ├── admin/            # Super Admin
│   │   │   │   │   ├── principal/
│   │   │   │   │   ├── teacher/
│   │   │   │   │   ├── student/
│   │   │   │   │   ├── parent/
│   │   │   │   │   ├── accountant/
│   │   │   │   │   ├── librarian/
│   │   │   │   │   └── receptionist/
│   │   │   │   ├── api/                  # Next.js route handlers (BFF optional)
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── providers.tsx
│   │   │   │   └── globals.css
│   │   │   ├── components/
│   │   │   │   ├── ui/                   # Re-exports from @rs-digital/ui
│   │   │   │   ├── layout/               # Shell, sidebar, header, breadcrumbs
│   │   │   │   ├── forms/                # Form field wrappers
│   │   │   │   ├── data-display/         # Tables, cards, stats
│   │   │   │   ├── feedback/             # Toasts, alerts, modals
│   │   │   │   └── domain/               # Feature-specific composites
│   │   │   ├── hooks/
│   │   │   │   ├── use-auth.ts
│   │   │   │   ├── use-permissions.ts
│   │   │   │   ├── use-cms-content.ts
│   │   │   │   └── use-socket.ts
│   │   │   ├── lib/
│   │   │   │   ├── api-client.ts         # Typed fetch wrapper
│   │   │   │   ├── auth.ts               # Token storage, refresh logic
│   │   │   │   ├── socket.ts
│   │   │   │   └── utils.ts
│   │   │   ├── stores/                   # Zustand (client state only)
│   │   │   ├── types/                    # Frontend-only types
│   │   │   └── middleware.ts             # Auth guard, role routing
│   │   ├── next.config.ts
│   │   ├── tailwind.config.ts
│   │   └── package.json
│   │
│   └── api/                              # NestJS Backend
│       ├── prisma/
│       │   ├── schema.prisma
│       │   ├── migrations/
│       │   └── seed/
│       │       ├── seed.ts
│       │       └── data/                 # Default roles, permissions, CMS
│       ├── src/
│       │   ├── main.ts
│       │   ├── app.module.ts
│       │   ├── config/                   # ConfigModule factories
│       │   │   ├── app.config.ts
│       │   │   ├── database.config.ts
│       │   │   ├── jwt.config.ts
│       │   │   ├── redis.config.ts
│       │   │   └── mail.config.ts
│       │   ├── common/
│       │   │   ├── decorators/
│       │   │   ├── filters/              # Global exception filter
│       │   │   ├── guards/               # JwtAuthGuard, RolesGuard, PermissionsGuard
│       │   │   ├── interceptors/         # Transform, logging, audit
│       │   │   ├── pipes/                # ZodValidationPipe
│       │   │   ├── middleware/           # RequestId, rate limit
│       │   │   └── utils/
│       │   ├── infrastructure/
│       │   │   ├── prisma/               # PrismaService
│       │   │   ├── redis/                # RedisService
│       │   │   ├── mail/                 # MailService (Nodemailer)
│       │   │   ├── storage/              # CloudinaryService
│       │   │   ├── pdf/                  # PdfService (PDFKit)
│       │   │   ├── qr/                   # QrService
│       │   │   └── cache/                # Cache abstraction
│       │   └── modules/                  # Domain modules (see Section 4)
│       ├── test/
│       ├── nest-cli.json
│       └── package.json
│
├── packages/
│   ├── shared/
│   │   ├── src/
│   │   │   ├── schemas/                  # Zod schemas (shared validation)
│   │   │   ├── types/                    # DTOs, enums, interfaces
│   │   │   ├── constants/                # Roles, permissions, status enums
│   │   │   └── utils/                    # Date, currency, slug helpers
│   │   └── package.json
│   │
│   ├── ui/
│   │   ├── src/
│   │   │   ├── components/               # Shadcn primitives + composites
│   │   │   ├── hooks/
│   │   │   └── lib/
│   │   └── package.json
│   │
│   └── config/
│       ├── eslint/
│       ├── typescript/
│       └── tailwind/
│
├── docker/
│   ├── docker-compose.yml
│   ├── docker-compose.prod.yml
│   ├── Dockerfile.web
│   └── Dockerfile.api
│
├── scripts/
│   ├── setup.sh
│   ├── migrate.sh
│   └── seed-production.sh
│
├── docs/
├── .env.example
├── turbo.json                            # Turborepo orchestration
├── pnpm-workspace.yaml
└── package.json
```

---

## 4. Backend Domain Modules

Each NestJS module follows: `controller → service → repository (Prisma) → DTO (Zod from @rs-digital/shared)`.

```
modules/
├── auth/                 # Login, refresh, logout, password reset
├── users/                # User CRUD, profile, avatar
├── rbac/                 # Roles, permissions, role-permission mapping
├── cms/                  # Pages, menus, site settings, branding
├── institute/            # Branches, departments, academic years, sessions
├── admissions/           # Enquiry, application, enrollment
├── students/             # Student profiles, documents, ID cards
├── staff/                # Teachers, non-teaching staff
├── academics/            # Classes, sections, subjects, timetable
├── attendance/           # Student & staff attendance
├── examinations/         # Exams, marks, grades, report cards
├── fees/                 # Fee structures, invoices, payments, receipts
├── library/              # Books, issue/return, fines
├── inventory/            # Assets, stock, procurement
├── transport/            # Routes, vehicles, assignments
├── hostel/               # Rooms, allocations
├── communication/        # Notices, announcements, SMS/email campaigns
├── reports/              # Analytics, exports, dashboards
├── notifications/        # In-app + push + email triggers
├── audit/                # Audit trail for all mutations
├── settings/             # System config, feature flags, integrations
└── realtime/             # Socket.io gateway, events
```

---

## 5. CMS-First Design (Zero Code Edits Post-Deploy)

Super Admin manages via `/dashboard/admin`:

| Configurable Entity | Stored In | Effect |
|--------------------|-----------|--------|
| Site name, logo, favicon, colors | `site_settings` | Global branding |
| Navigation menus | `menus`, `menu_items` | Sidebar & public nav |
| Dynamic pages | `cms_pages` | `/[slug]` public pages |
| Email templates | `email_templates` | Nodemailer content |
| PDF templates | `pdf_templates` | Certificates, receipts, ID cards |
| Feature flags | `feature_flags` | Enable/disable modules |
| Role permissions | `permissions`, `role_permissions` | RBAC matrix |
| Academic calendar | `academic_calendars` | Dates, holidays |
| Fee categories | `fee_categories` | Billing rules |
| Grading scales | `grading_scales` | Exam evaluation |
| Notification rules | `notification_rules` | Automation triggers |

All frontend labels for configurable content come from API — no hardcoded business copy in components.

---

## 6. Authentication & Authorization Flow

```
Login Request
     │
     ▼
┌─────────────┐    Validate credentials    ┌─────────────┐
│ Auth Module │ ─────────────────────────► │   MySQL     │
└──────┬──────┘                            └─────────────┘
       │
       │ Issue access_token (15m) + refresh_token (7d, httpOnly cookie)
       ▼
┌─────────────┐
│   Client    │  Stores access in memory; refresh in httpOnly cookie
└──────┬──────┘
       │
       │ API Request + Bearer access_token
       ▼
┌─────────────┐    Expired?    ┌─────────────┐
│ JwtGuard    │ ─────────────► │ Refresh flow│
└──────┬──────┘                └─────────────┘
       │
       ▼
┌─────────────┐    Check role + permissions
│ RBAC Guard  │
└──────┬──────┘
       ▼
   Controller
```

### Role Hierarchy

| Role | Scope |
|------|-------|
| `SUPER_ADMIN` | Full system; CMS; all institutes/branches |
| `ADMIN` | Institute-level administration |
| `PRINCIPAL` | Academic oversight, reports |
| `TEACHER` | Classes, attendance, marks |
| `STUDENT` | Own profile, fees, results |
| `PARENT` | Linked students' data |
| `ACCOUNTANT` | Fees, invoices, financial reports |
| `LIBRARIAN` | Library module |
| `RECEPTIONIST` | Admissions, enquiries |
| `STAFF` | General staff operations |

Permissions are granular: `{module}.{action}` e.g. `students.create`, `fees.approve`.

---

## 7. Caching Strategy (Redis)

| Key Pattern | TTL | Purpose |
|-------------|-----|---------|
| `cms:settings` | 5 min | Site settings |
| `cms:menu:{location}` | 5 min | Navigation |
| `user:permissions:{userId}` | 10 min | RBAC cache |
| `session:refresh:{tokenId}` | 7 days | Refresh token store |
| `ratelimit:{ip}:{route}` | 1 min | Rate limiting |
| `dashboard:stats:{role}:{id}` | 2 min | Dashboard widgets |

Cache invalidation via domain events on mutation (NestJS EventEmitter).

---

## 8. Real-Time Architecture (Socket.io)

```
Client ──► Socket.io Gateway ──► Redis Adapter (multi-instance)
                    │
                    ├── notification:{userId}     # Personal notifications
                    ├── attendance:{classId}    # Live attendance
                    ├── announcement:global       # Institute-wide
                    └── fee:payment:{studentId}   # Payment confirmations
```

Rooms are permission-gated; connection requires valid JWT.

---

## 9. File & Media Pipeline

```
Upload Request → API (multer memory) → Validate (type, size)
                                            │
                                            ▼
                                    Cloudinary Upload
                                            │
                                            ▼
                                    Store URL + metadata in MySQL
                                            │
                                            ▼
                                    Return CDN URL to client
```

Supported: images (logo, photos, documents scan), PDFs (certificates), generated QR codes.

---

## 10. Observability & Audit

| Concern | Tool/Pattern |
|---------|-------------|
| Request logging | Pino structured logs |
| Audit trail | `audit_logs` table — who, what, when, before/after JSON |
| Health checks | `/health`, `/health/db`, `/health/redis` |
| Error tracking | Sentry (production) |
| API docs | Swagger/OpenAPI at `/api/docs` |

---

## 11. CI/CD Pipeline

```
Push/PR → Lint + Type Check → Unit Tests → Build → Docker Image → Deploy Staging → Manual Promote → Production
```

- **Branch strategy**: `main` (production), `develop` (staging), `feature/*`
- **Database migrations**: Prisma migrate in CI before deploy
- **Secrets**: Environment variables via deployment platform; never in repo

---

## 12. Scalability Path

| Phase | Architecture |
|-------|-------------|
| Phase 1 | Modular monolith, single MySQL, Redis |
| Phase 2 | Read replicas, Redis cluster, CDN for static |
| Phase 3 | Extract high-traffic modules (notifications, reports) to microservices |
| Phase 4 | Multi-branch/multi-institute tenant isolation |

Schema includes `institute_id` and `branch_id` on all domain tables from day one.

---

## 13. Security Checklist

- [ ] HTTPS only; HSTS headers
- [ ] JWT short-lived; refresh token rotation with reuse detection
- [ ] bcrypt password hashing (cost 12)
- [ ] Zod validation on all inputs
- [ ] Prisma parameterized queries (no raw SQL unless audited)
- [ ] CORS whitelist
- [ ] Rate limiting on auth endpoints
- [ ] Helmet security headers
- [ ] File upload type/size validation
- [ ] RBAC on every protected route
- [ ] Audit log on sensitive mutations
- [ ] SQL injection / XSS prevention via framework defaults

---

## 14. Approval Gate

**This document defines architecture only.** Module implementation begins after approval of:

1. This architecture overview
2. [Database Planning](./DATABASE-PLANNING.md)
3. [API Architecture](./API-ARCHITECTURE.md)
4. [Frontend Architecture](./FRONTEND-ARCHITECTURE.md)
5. [Feature Roadmap](./ROADMAP.md)

Upon approval, Phase 1 scaffolding will be generated: monorepo setup, auth module, RBAC, CMS foundation, and dashboard shell.
