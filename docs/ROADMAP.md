# Feature Roadmap — RS Digital ERP

## Delivery Philosophy

- **Phase-based delivery** — each phase is deployable and usable
- **Foundation first** — auth, RBAC, CMS before domain modules
- **Super Admin always first** — every module ships with its admin configuration UI
- **No fake data in production** — seed data for dev/staging only

---

## Phase 0: Architecture & Scaffolding (Current)

**Status:** Awaiting approval

| Deliverable | Description |
|-------------|-------------|
| Architecture docs | Complete system design |
| Monorepo setup | Turborepo + pnpm workspaces |
| Docker Compose | MySQL, Redis, API, Web |
| Prisma init | Base schema, migration tooling |
| Shared package | Types, constants, base Zod schemas |
| UI package | Shadcn setup, core primitives |
| CI pipeline | Lint, type-check, test, build |

**Exit criteria:** Monorepo builds; DB connects; health check passes.

---

## Phase 1: Core Platform (Weeks 1–3)

### 1.1 Authentication & RBAC

| Feature | Super Admin Configurable |
|---------|-------------------------|
| Login / logout / refresh | — |
| Password reset flow | Email template |
| JWT + refresh rotation | Token expiry in settings |
| Role management | Create/edit roles |
| Permission matrix | Assign permissions to roles |
| User management | CRUD users, assign roles |
| Audit logging | View/search audit trail |

### 1.2 CMS Foundation

| Feature | Super Admin Configurable |
|---------|-------------------------|
| Site settings | Name, logo, colors, contact |
| Dynamic pages | Create/edit/publish pages |
| Menu management | Header, sidebar, footer menus |
| Email templates | All transactional emails |
| Feature flags | Enable/disable modules |

### 1.3 Dashboard Shell

| Feature | Detail |
|---------|--------|
| Role-based routing | Middleware redirect |
| Responsive sidebar | CMS-driven menu |
| Notification bell | Real-time via Socket.io |
| Profile settings | Avatar, password change |
| Dark/light theme | From site settings |

**Exit criteria:** Super Admin can log in, configure site, manage users/roles, create CMS pages. All other roles see permission-appropriate empty dashboards.

---

## Phase 2: Institute Setup & Academics (Weeks 4–6)

### 2.1 Institute Configuration

| Module | Features |
|--------|----------|
| Institute profile | Name, branches, contact, logo |
| Academic years | Create, set current |
| Sessions/terms | Within academic year |
| Departments | Academic departments |
| Classes & sections | Grade structure |
| Subjects | Subject catalog |
| Class-subject mapping | Assign subjects to classes |
| Timetable | Period slots, teacher assignment |
| Holiday calendar | Institute holidays |

### 2.2 Staff Management

| Feature | Detail |
|---------|--------|
| Staff profiles | Link to user accounts |
| Staff documents | Upload certificates |
| Class assignments | Teacher → class/subject |
| Staff attendance | Daily marking |
| Leave management | Request/approve flow |

**Exit criteria:** Institute structure configured; staff onboarded; timetable visible.

---

## Phase 3: Student Lifecycle (Weeks 7–10)

### 3.1 Admissions

| Feature | Detail |
|---------|--------|
| Enquiry management | Lead tracking |
| Online application | Application form (CMS-configurable fields) |
| Application review | Approve/reject workflow |
| Enrollment | Convert to student |
| Document upload | Via Cloudinary |

### 3.2 Student Management

| Feature | Detail |
|---------|--------|
| Student profiles | Full biodata |
| Enrollment records | Class/section per year |
| Student documents | Certificates, photos |
| ID card generation | PDF + QR code |
| Promotion | Bulk class promotion |
| Student portal | Timetable, attendance, results view |

### 3.3 Parent Portal

| Feature | Detail |
|---------|--------|
| Parent accounts | Linked to students |
| Multi-child view | Dashboard per child |
| Fee status | Dues and payment history |
| Attendance alerts | Absence notifications |

**Exit criteria:** Full admission-to-enrollment flow; student/parent portals functional.

---

## Phase 4: Daily Operations (Weeks 11–14)

### 4.1 Attendance

| Feature | Detail |
|---------|--------|
| Class attendance | Daily marking by teacher |
| Bulk marking | Mark all present/absent |
| Attendance reports | Daily/monthly/class-wise |
| Absentee alerts | Auto-notify parents |
| Staff attendance | Separate tracking |
| Live updates | Socket.io for admin view |

### 4.2 Examinations

| Feature | Detail |
|---------|--------|
| Exam types | Configurable (unit, mid, final) |
| Exam scheduling | Date, subjects, max marks |
| Marks entry | By teacher, bulk import |
| Grading scales | Admin-configurable grades |
| Report cards | PDF generation |
| Result publishing | Notify students/parents |

### 4.3 Communication

| Feature | Detail |
|---------|--------|
| Notices | Institute-wide notices |
| Announcements | Targeted (class/role/user) |
| Internal messaging | Staff-to-staff |
| Email campaigns | Bulk email via templates |
| SMS integration | Gateway-ready architecture |

**Exit criteria:** Teachers mark attendance and enter marks; students/parents receive results and notices.

---

## Phase 5: Financial Management (Weeks 15–18)

### 5.1 Fee Management

| Feature | Detail |
|---------|--------|
| Fee categories | Tuition, transport, hostel, misc |
| Fee structures | Per class/category/year |
| Invoice generation | Auto on enrollment |
| Payment recording | Manual + online-ready |
| Receipt generation | PDF via PDFKit |
| Discounts/scholarships | Concession rules |
| Late fee/fines | Auto-calculation rules |
| Fee reports | Collection, outstanding, defaulters |
| Dashboard charts | Collection trends (Chart.js) |

**Exit criteria:** Complete fee lifecycle from structure to receipt; accountant dashboard with financial reports.

---

## Phase 6: Extended Modules (Weeks 19–24)

### 6.1 Library

| Feature | Detail |
|---------|--------|
| Book catalog | Categories, ISBN, copies |
| Issue/return | Barcode/QR scanning ready |
| Overdue tracking | Auto-fine calculation |
| Library reports | Popular books, overdue list |

### 6.2 Inventory & Assets

| Feature | Detail |
|---------|--------|
| Asset registry | Computers, equipment |
| Stock management | Consumables in/out |
| Vendor management | Supplier records |
| Purchase orders | Procurement workflow |

### 6.3 Transport

| Feature | Detail |
|---------|--------|
| Vehicle registry | Fleet management |
| Route management | Stops, timings |
| Student assignment | Route allocation |
| Transport fees | Linked to fee module |

### 6.4 Hostel

| Feature | Detail |
|---------|--------|
| Building/room setup | Capacity management |
| Room allocation | Student assignment |
| Hostel fees | Linked to fee module |

**Exit criteria:** All operational modules functional with Super Admin configuration.

---

## Phase 7: Reports & Analytics (Weeks 25–27)

| Report | Roles |
|--------|-------|
| Enrollment statistics | Admin, Principal |
| Attendance summary | Admin, Principal, Teacher |
| Academic performance | Admin, Principal, Teacher |
| Fee collection | Admin, Accountant |
| Staff report | Admin, Principal |
| Library report | Librarian |
| Custom report builder | Super Admin |
| Export (CSV/PDF) | All report viewers |

Dashboard widgets configurable per role by Super Admin.

**Exit criteria:** Comprehensive reporting with charts and export.

---

## Phase 8: Production Hardening (Weeks 28–30)

| Area | Tasks |
|------|-------|
| Security audit | Penetration testing, OWASP review |
| Performance | Load testing, query optimization |
| Backup/restore | Automated backup verification |
| Monitoring | Sentry, health checks, alerting |
| Documentation | Admin user guide, API docs |
| Training | Super Admin training materials |
| Deployment | Production deployment runbook |

**Exit criteria:** Production deployment with monitoring, backups, and documentation.

---

## Module Dependency Graph

```
Phase 1: Auth + RBAC + CMS + Dashboard Shell
    │
    ▼
Phase 2: Institute Setup + Staff
    │
    ▼
Phase 3: Admissions + Students + Parents
    │
    ├──► Phase 4: Attendance + Exams + Communication
    │
    ├──► Phase 5: Fees (depends on students)
    │
    └──► Phase 6: Library, Inventory, Transport, Hostel
              │
              ▼
         Phase 7: Reports (depends on all data modules)
              │
              ▼
         Phase 8: Production Hardening
```

---

## Priority Matrix

| Priority | Module | Business Impact |
|----------|--------|----------------|
| P0 | Auth, RBAC, CMS | Platform foundation |
| P0 | Institute, Academic Structure | Required for all modules |
| P0 | Students, Admissions | Core institute operation |
| P1 | Attendance, Examinations | Daily academic operations |
| P1 | Fees | Revenue management |
| P1 | Communication | Institute-wide reach |
| P2 | Library | Computer institute specific |
| P2 | Inventory | Asset tracking |
| P3 | Transport, Hostel | Optional based on institute needs |
| P2 | Reports & Analytics | Decision making |

---

## Approval Required

Please review and approve:

1. **Phase order** — Is the priority sequence correct for RS Digital Library & Computer Institute?
2. **Module scope** — Any modules to add, remove, or reprioritize?
3. **Architecture docs** — Any changes to tech stack, folder structure, or patterns?
4. **Database plan** — Any entities missing or unnecessary?

Upon approval, **Phase 0 scaffolding + Phase 1 implementation** will begin.
