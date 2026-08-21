# Coding Standards — RS Digital ERP

## 1. Mandatory Development Rules

Every contributor and generated code must follow these rules. They are non-negotiable.

| # | Rule | Implementation |
|---|------|----------------|
| 1 | Clean, modular, reusable code | Domain modules, shared packages, single-responsibility files |
| 2 | No unnecessary files or folders | Only create what a feature requires; no scaffold clutter |
| 3 | No duplicate code | Shared Zod schemas, UI components, repository patterns |
| 4 | Reusable components everywhere | `@rs-digital/ui` for UI; templates for page patterns |
| 5 | Lightweight, optimized codebase | No dead code, no unused exports, tree-shake friendly |
| 6 | Minimize JS bundle size | Dynamic imports for charts/editors; RSC by default |
| 7 | Optimize database queries | Repository layer, explicit `select`/`include`, indexed FKs |
| 8 | Lazy loading where appropriate | `next/dynamic` for heavy client components |
| 9 | SOLID where applicable | Thin controllers, service/repository separation, DI |
| 10 | Proper folder structure | Follow monorepo layout in `docs/ARCHITECTURE.md` |
| 11 | Frontend and backend separate | `apps/web` and `apps/api`; communicate via REST/WebSocket only |
| 12 | Super Admin configurable features | Feature flags, CMS settings, module config in MySQL |
| 13 | Never hardcode institute info | All branding, labels, and institute data from DB/API |
| 14 | Editable content in database | Pages, menus, templates, grading scales, fee categories |
| 15 | Validation on every CRUD | Zod schemas in `@rs-digital/shared`; pipe + form resolver |
| 16 | Security best practices | JWT, refresh rotation, RBAC, bcrypt, input sanitization |
| 17 | Optimize images and assets | Cloudinary transforms; Next.js `Image`; no raw large files |
| 18 | Avoid unnecessary libraries | Use stack already defined; justify any new dependency |
| 19 | High performance, fast page load | Cache (Redis + TanStack Query), SSR/RSC, code splitting |
| 20 | Enterprise-quality, production-ready | No placeholders, no TODO stubs shipped to production |
| 21 | Modern, responsive, mobile-first UI | Tailwind breakpoints; test at 375px width minimum |
| 22 | Design for future expansion | `institute_id`/`branch_id` on tables; modular NestJS domains |
| 23 | Consistent naming conventions | See Section 2 below |
| 24 | Meaningful code only | No filler, no fake data in production, no demo endpoints |
| 25 | Comment only where necessary | Self-documenting code; comments for non-obvious business rules |
| 26 | RESTful, organized APIs | `/api/v1/{resource}`; see `docs/API-ARCHITECTURE.md` |
| 27 | Long-term maintainability | Typed contracts, migrations, audit logs, documentation |

---

## 2. General Principles

1. **Clarity over cleverness** — readable code beats compact code
2. **DRY within reason** — extract at third repetition, not first
3. **Single responsibility** — one reason to change per file/function
4. **Type safety** — no `any`; strict TypeScript everywhere
5. **Shared validation** — Zod schemas in `@rs-digital/shared`, never duplicated
6. **No magic strings** — constants and enums for statuses, roles, permissions
7. **Fail loudly** — explicit errors with context; no silent catches

---

## 3. Naming Conventions

### 2.1 Files & Directories

| Type | Convention | Example |
|------|-----------|---------|
| React components | PascalCase.tsx | `StudentForm.tsx` |
| Hooks | camelCase with `use` prefix | `use-permissions.ts` |
| Utilities | camelCase | `format-currency.ts` |
| NestJS modules | kebab-case directory | `fee-invoices/` |
| NestJS files | kebab-case with suffix | `students.controller.ts` |
| Zod schemas | camelCase with `.schema.ts` | `student.schema.ts` |
| Types/interfaces | PascalCase in `.types.ts` | `Student.types.ts` |
| Constants | SCREAMING_SNAKE in `.constants.ts` | `ROLES`, `PERMISSIONS` |
| Tests | same name + `.spec.ts` / `.test.tsx` | `students.service.spec.ts` |

### 2.2 Code Identifiers

| Type | Convention | Example |
|------|-----------|---------|
| Variables & functions | camelCase | `getStudentById` |
| Classes & interfaces | PascalCase | `StudentsService` |
| Enums | PascalCase name, SCREAMING_SNAKE values | `UserStatus.ACTIVE` |
| Database tables | snake_case plural | `fee_invoices` |
| Database columns | snake_case | `created_at` |
| API routes | kebab-case plural | `/fee-invoices` |
| Permission slugs | dot.notation | `students.create` |
| Env variables | SCREAMING_SNAKE | `DATABASE_URL` |
| CSS variables | kebab-case | `--primary-color` |
| React props | camelCase | `isLoading`, `onSubmit` |
| Event names | dot.notation | `student.enrolled` |

### 2.3 Prefixes & Suffixes

| Pattern | Usage |
|---------|-------|
| `create`, `update`, `delete`, `get`, `list` | Service method verbs |
| `is`, `has`, `can`, `should` | Boolean variables/functions |
| `handle` | Event handlers (`handleSubmit`) |
| `on` | Callback props (`onSubmit`) |
| `Dto` suffix | Data transfer objects |
| `Schema` suffix | Zod schemas |
| `Guard`, `Interceptor`, `Filter` | NestJS infrastructure |

---

## 4. TypeScript Standards

```typescript
// tsconfig strict mode — always enabled
{
  "strict": true,
  "noUncheckedIndexedAccess": true,
  "noImplicitReturns": true,
  "noFallthroughCasesInSwitch": true
}
```

### Rules

- Prefer `interface` for object shapes; `type` for unions/intersections
- Use `const` assertions for literal objects
- Never use `@ts-ignore`; use `@ts-expect-error` with comment if unavoidable
- Export types alongside schemas from shared package
- Use discriminated unions for status variants

```typescript
// Good
type FeeInvoiceStatus = 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE' | 'CANCELLED';

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  status: UserStatus;
}

// Avoid
const student: any = fetchStudent();
```

---

## 5. Backend (NestJS) Standards

### 4.1 Module Structure

Every module must contain:

```
module-name/
├── module-name.module.ts
├── module-name.controller.ts
├── module-name.service.ts
├── module-name.repository.ts
└── __tests__/
    └── module-name.service.spec.ts
```

### 4.2 Controller Rules

- Max 10 lines per handler method — delegate to service
- Always use `@ApiTags`, `@ApiOperation`, `@ApiResponse` for Swagger
- Return via `TransformInterceptor` — never raw objects
- Use `@RequirePermissions()` on every non-public endpoint

### 4.3 Service Rules

- One service per domain module
- Use `prisma.$transaction()` for multi-table mutations
- Emit events for cross-module effects — never import another module's service directly
- Throw domain-specific exceptions extending `HttpException`

### 4.4 Repository Rules

- All Prisma queries live in repository classes
- Repository methods named after query intent: `findActiveByClassId`
- Include soft-delete filter by default: `where: { deletedAt: null }`
- Use `select` or `include` explicitly — never return full model

### 4.4 Error Handling

```typescript
// Domain exception
throw new BusinessRuleException('Cannot delete class with enrolled students');

// Never
throw new Error('something went wrong');
```

---

## 6. Frontend (Next.js) Standards

### 5.1 Component Rules

- **Server Components by default** — add `'use client'` only when needed (hooks, events, browser APIs)
- One component per file
- Props interface defined above component
- No API calls in components — use TanStack Query hooks
- No inline styles — Tailwind classes only

### 5.2 Hook Rules

- Custom hooks in `hooks/` directory
- Prefix with `use`
- Data-fetching hooks wrap TanStack Query: `useStudents(filters)`

### 5.3 File Size Limits

| File Type | Max Lines |
|-----------|-----------|
| Component | 200 |
| Hook | 100 |
| Service | 300 |
| Controller | 150 |
| Schema | 100 |

Split when exceeded.

---

## 7. Database Standards

- All tables: UUID PK, `created_at`, `updated_at`
- User-facing tables: `created_by`, `updated_by`, `deleted_at`
- Monetary: `Decimal(12,2)` — never Float
- Dates: store UTC in DB; convert to institute timezone in API layer
- JSON columns: use for flexible config only; core queryable fields must be columns
- Every FK column gets an index
- Migration must be reversible in development

---

## 8. Validation Standards

```typescript
// packages/shared/src/schemas/student.schema.ts
import { z } from 'zod';

export const createStudentSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.string().email().optional(),
  dateOfBirth: z.coerce.date(),
  classId: z.string().uuid(),
  sectionId: z.string().uuid(),
});

export type CreateStudentDto = z.infer<typeof createStudentSchema>;
```

- Same schema used in frontend form resolver and backend validation pipe
- Extend schemas for update: `createStudentSchema.partial()` for PATCH
- Never validate in both controller AND service — pipe handles it once

---

## 9. Git Standards

### Commit Messages

```
type(scope): description

feat(students): add bulk enrollment endpoint
fix(fees): correct late fee calculation for partial payments
refactor(auth): extract refresh token rotation to service
docs(architecture): add database planning document
chore(deps): upgrade prisma to 6.x
```

Types: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `perf`, `ci`

### Branch Naming

```
feature/student-id-card-generation
fix/fee-receipt-pdf-encoding
refactor/cms-menu-permissions
release/v1.2.0
```

---

## 10. Testing Standards

| Layer | Tool | Coverage Target |
|-------|------|----------------|
| Unit (service) | Jest | 80% on business logic |
| Integration (API) | Jest + Supertest | All CRUD endpoints |
| E2E | Playwright | Critical user flows |
| Component | Testing Library | Form validation, permissions |

### Test Naming

```typescript
describe('StudentsService', () => {
  describe('create', () => {
    it('should create student and emit student.enrolled event', async () => {});
    it('should reject duplicate admission number', async () => {});
  });
});
```

---

## 11. Security Standards

- Never log passwords, tokens, or PII
- Sanitize user HTML input (CMS rich text) with DOMPurify
- All file uploads validated server-side (MIME + size)
- Rate limit auth endpoints
- Audit log all create/update/delete on domain entities
- Environment secrets never in code or git

---

## 12. Import Order

```typescript
// 1. Node built-ins
import { readFile } from 'fs/promises';

// 2. External packages
import { Injectable } from '@nestjs/common';
import { z } from 'zod';

// 3. Internal packages (monorepo)
import { createStudentSchema } from '@rs-digital/shared';

// 4. Relative imports
import { StudentsRepository } from './students.repository';
```

---

## 13. Code Review Checklist

- [ ] All 27 development rules satisfied
- [ ] Types complete — no `any`
- [ ] Zod schema in shared package (every CRUD endpoint)
- [ ] Permission guard on endpoint
- [ ] Audit event emitted for mutations
- [ ] Soft delete respected in queries
- [ ] DB queries use explicit select/include (no over-fetching)
- [ ] Heavy components lazy-loaded
- [ ] Responsive UI tested at mobile breakpoint (375px)
- [ ] Error states handled (loading, empty, error)
- [ ] No hardcoded institute info or business strings
- [ ] Feature configurable from Super Admin where applicable
- [ ] No unnecessary files, dependencies, or duplicate logic
- [ ] Tests for business logic
- [ ] Swagger docs updated
