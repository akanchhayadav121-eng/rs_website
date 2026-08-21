# Database Planning — RS Digital ERP

## 1. Design Principles

| Principle | Rule |
|-----------|------|
| Normalization | 3NF minimum; denormalize only for proven read hotspots |
| Multi-tenancy ready | Every domain table includes `institute_id`; branch-scoped tables include `branch_id` |
| Soft delete | `deleted_at` on user-facing entities; hard delete for junction tables |
| Audit columns | `created_at`, `updated_at`, `created_by`, `updated_by` on all mutable tables |
| UUID primary keys | `@id @default(uuid())` for distributed-safe IDs |
| Indexing | Index all FK columns, status fields, and common filter combinations |
| CMS in DB | No business labels or templates in code — all in MySQL |

---

## 2. Entity Relationship Overview

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  Institute  │────►│   Branch    │────►│  Department │
└──────┬──────┘     └──────┬──────┘     └─────────────┘
       │                   │
       │            ┌──────┴──────┐
       │            ▼             ▼
       │     ┌───────────┐  ┌───────────┐
       │     │ Academic  │  │   Class   │
       │     │   Year    │  │  Section  │
       │     └───────────┘  └─────┬─────┘
       │                          │
       ▼                          ▼
┌─────────────┐            ┌─────────────┐
│    User     │◄──────────►│   Student   │
└──────┬──────┘            └─────────────┘
       │
       ├──► Role ──► RolePermission ──► Permission
       │
       ├──► Staff (Teacher/Admin/...)
       │
       └──► Parent ──► StudentParent (link)
```

---

## 3. Schema Domains & Tables

### 3.1 Core & Authentication

```prisma
// Conceptual — full schema generated at implementation

model Institute {
  id          String   @id @default(uuid())
  name        String
  code        String   @unique
  logoUrl     String?  @map("logo_url")
  address     Json?
  contact     Json?
  settings    Json?    // institute-level overrides
  isActive    Boolean  @default(true) @map("is_active")
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")
  branches    Branch[]
  users       User[]
}

model Branch {
  id          String   @id @default(uuid())
  instituteId String   @map("institute_id")
  name        String
  code        String
  address     Json?
  isActive    Boolean  @default(true) @map("is_active")
  institute   Institute @relation(fields: [instituteId], references: [id])
  @@unique([instituteId, code])
}

model User {
  id            String    @id @default(uuid())
  instituteId   String    @map("institute_id")
  branchId      String?   @map("branch_id")
  email         String
  passwordHash  String    @map("password_hash")
  firstName     String    @map("first_name")
  lastName      String    @map("last_name")
  phone         String?
  avatarUrl     String?   @map("avatar_url")
  status        UserStatus @default(ACTIVE)
  lastLoginAt   DateTime? @map("last_login_at")
  deletedAt     DateTime? @map("deleted_at")
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")
  roles         UserRole[]
  refreshTokens RefreshToken[]
  @@unique([instituteId, email])
}

enum UserStatus {
  ACTIVE
  INACTIVE
  SUSPENDED
  PENDING
}

model Role {
  id          String   @id @default(uuid())
  instituteId String?  @map("institute_id") // null = system role
  name        String
  slug        String   @unique
  description String?
  isSystem    Boolean  @default(false) @map("is_system")
  permissions RolePermission[]
  users       UserRole[]
}

model Permission {
  id          String   @id @default(uuid())
  module      String   // e.g. "students"
  action      String   // e.g. "create"
  slug        String   @unique // "students.create"
  description String?
  roles       RolePermission[]
}

model RefreshToken {
  id        String   @id @default(uuid())
  userId    String   @map("user_id")
  tokenHash String   @map("token_hash")
  expiresAt DateTime @map("expires_at")
  revokedAt DateTime? @map("revoked_at")
  userAgent String?  @map("user_agent")
  ipAddress String?  @map("ip_address")
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

### 3.2 CMS & Configuration

| Table | Purpose | Key Fields |
|-------|---------|------------|
| `site_settings` | Global key-value config | `key`, `value` (JSON), `group`, `is_public` |
| `cms_pages` | Dynamic public pages | `slug`, `title`, `content` (JSON blocks), `meta`, `status`, `published_at` |
| `menus` | Menu containers | `name`, `location` (header/sidebar/footer) |
| `menu_items` | Menu entries | `menu_id`, `label`, `url`, `icon`, `order`, `parent_id`, `permission_slug` |
| `email_templates` | Email content | `slug`, `subject`, `body_html`, `variables` (JSON) |
| `pdf_templates` | PDF layouts | `slug`, `template_data` (JSON), `page_size` |
| `feature_flags` | Module toggles | `key`, `enabled`, `config` (JSON) |
| `notification_rules` | Automation | `event`, `channels` (JSON), `template_slug`, `conditions` (JSON) |

### 3.3 Academic Structure

| Table | Purpose |
|-------|---------|
| `academic_years` | `{ name, start_date, end_date, is_current }` |
| `sessions` | Terms/semesters within academic year |
| `departments` | Academic departments |
| `classes` | Grade/class levels linked to department |
| `sections` | Sections within a class |
| `subjects` | Subject catalog |
| `class_subjects` | Subject assignment to class/section |
| `timetable_slots` | Day, period, room, teacher, subject |
| `holidays` | Calendar holidays |

### 3.4 Students & Admissions

| Table | Purpose |
|-------|---------|
| `admissions_enquiries` | Pre-admission leads |
| `admission_applications` | Formal applications with documents |
| `students` | Enrolled student profile |
| `student_documents` | Uploaded docs (Cloudinary URLs) |
| `student_parents` | Parent-student linkage |
| `student_enrollments` | Class/section per academic year |
| `student_id_cards` | Generated ID with QR reference |
| `student_promotions` | Promotion history |

**Student key fields**: `admission_number`, `roll_number`, `date_of_birth`, `gender`, `blood_group`, `address`, `guardian_info` (JSON), `photo_url`, `qr_code_url`

### 3.5 Staff

| Table | Purpose |
|-------|---------|
| `staff` | Employee profile linked to User |
| `staff_documents` | Certificates, contracts |
| `staff_assignments` | Class/subject assignments |
| `staff_attendance` | Daily attendance records |
| `staff_leaves` | Leave requests and approvals |

### 3.6 Attendance

| Table | Purpose |
|-------|---------|
| `attendance_sessions` | Daily session per class/section |
| `attendance_records` | Per-student status (present/absent/late) |
| `attendance_summaries` | Monthly aggregates (materialized/cached) |

### 3.7 Examinations

| Table | Purpose |
|-------|---------|
| `exam_types` | Unit test, mid-term, final (CMS-configurable) |
| `exams` | Exam schedule |
| `exam_subjects` | Subject-wise exam config |
| `marks_entries` | Marks per student per subject |
| `grading_scales` | Grade boundaries (editable by admin) |
| `report_cards` | Generated report metadata + PDF URL |

### 3.8 Fees & Finance

| Table | Purpose |
|-------|---------|
| `fee_categories` | Tuition, transport, hostel, etc. |
| `fee_structures` | Amount per class/category/academic year |
| `fee_invoices` | Generated invoices |
| `fee_invoice_items` | Line items |
| `fee_payments` | Payment records |
| `fee_receipts` | Receipt PDF references |
| `fee_discounts` | Scholarships, concessions |
| `fee_fines` | Late payment penalties |

**Financial integrity**: All monetary values stored as `Decimal(12,2)`; never float.

### 3.9 Library

| Table | Purpose |
|-------|---------|
| `book_categories` | Fiction, reference, course books |
| `books` | Title, ISBN, copies, shelf |
| `book_issues` | Issue/return tracking |
| `library_fines` | Overdue fines linked to fees |

### 3.10 Inventory & Assets

| Table | Purpose |
|-------|---------|
| `asset_categories` | Computers, furniture, equipment |
| `assets` | Asset registry |
| `stock_items` | Consumables |
| `stock_transactions` | In/out/adjustment |
| `vendors` | Supplier records |
| `purchase_orders` | Procurement |

### 3.11 Transport & Hostel

| Table | Purpose |
|-------|---------|
| `vehicles` | Fleet registry |
| `transport_routes` | Route definitions |
| `transport_assignments` | Student-route mapping |
| `hostel_buildings` | Building/floor |
| `hostel_rooms` | Room capacity |
| `hostel_allocations` | Student room assignments |

### 3.12 Communication

| Table | Purpose |
|-------|---------|
| `notices` | Institute notices |
| `announcements` | Targeted announcements |
| `announcement_targets` | Role/class/user targeting |
| `messages` | Internal messaging |
| `sms_logs` | SMS dispatch log (future gateway) |

### 3.13 Notifications & Audit

| Table | Purpose |
|-------|---------|
| `notifications` | In-app notifications per user |
| `notification_preferences` | User channel preferences |
| `audit_logs` | `{ user_id, action, entity, entity_id, old_value, new_value, ip, timestamp }` |

---

## 4. Indexing Strategy

```sql
-- Examples (applied via Prisma @@index)

-- Users
INDEX idx_users_institute_status (institute_id, status)
INDEX idx_users_email (email)

-- Students
INDEX idx_students_admission (institute_id, admission_number)
INDEX idx_students_enrollment (academic_year_id, class_id, section_id)

-- Attendance
INDEX idx_attendance_date_class (attendance_session_id, student_id)
UNIQUE idx_attendance_unique (session_id, student_id)

-- Fees
INDEX idx_invoices_student_status (student_id, status)
INDEX idx_payments_date (paid_at)

-- Audit
INDEX idx_audit_entity (entity, entity_id)
INDEX idx_audit_user_date (user_id, created_at)
```

---

## 5. Migration Strategy

| Rule | Detail |
|------|--------|
| Tool | Prisma Migrate |
| Naming | `YYYYMMDDHHMMSS_descriptive_name` |
| Seed data | Default roles, permissions, Super Admin, CMS pages, site settings |
| Rollback | Forward-only in production; test migrations in staging |
| Data migrations | Separate scripts in `scripts/migrations/` for complex transforms |

### Seed Order

1. Permissions (system-wide)
2. Roles + RolePermissions
3. Super Admin user
4. Site settings defaults
5. Email/PDF template defaults
6. Feature flags (all modules)
7. Sample academic year (optional, dev only)

---

## 6. Data Retention & Backup

| Data Type | Retention | Backup |
|-----------|-----------|--------|
| Transactional | Indefinite | Daily full + hourly incremental |
| Audit logs | 7 years | Included in backup |
| Refresh tokens | Auto-purge on expiry | Not backed up |
| Soft-deleted records | 90 days then archive job | Included |
| Media (Cloudinary) | Indefinite | Cloudinary backup |

---

## 7. Prisma Configuration

```prisma
// prisma/schema.prisma (header)

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

// Conventions:
// - Table names: snake_case plural (@@map)
// - Column names: snake_case (@map)
// - Relations: explicit @relation with onDelete rules
// - Enums: PascalCase enum name, SCREAMING_SNAKE values
```

---

## 8. Estimated Table Count

| Domain | Tables |
|--------|--------|
| Core & Auth | 8 |
| CMS & Config | 8 |
| Academic | 10 |
| Students & Admissions | 8 |
| Staff | 5 |
| Attendance | 3 |
| Examinations | 6 |
| Fees | 8 |
| Library | 4 |
| Inventory | 6 |
| Transport & Hostel | 6 |
| Communication | 5 |
| Notifications & Audit | 3 |
| **Total** | **~80 tables** |

Full Prisma schema will be generated module-by-module upon approval.
