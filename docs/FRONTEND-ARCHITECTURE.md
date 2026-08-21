# Frontend Architecture — RS Digital ERP

## 1. Overview

Next.js 15 App Router frontend with role-based dashboard shells, CMS-driven content, and a shared component library. Every screen is responsive; every business label comes from the API.

---

## 2. Route Architecture

```
src/app/
├── (public)/                    # No auth required
│   ├── layout.tsx               # Public header/footer from CMS menu
│   ├── page.tsx                 # Landing page
│   ├── login/page.tsx
│   ├── forgot-password/page.tsx
│   ├── reset-password/page.tsx
│   └── [slug]/page.tsx          # CMS dynamic pages
│
├── (dashboard)/                 # Auth required
│   ├── layout.tsx               # Dashboard shell (sidebar + header)
│   ├── page.tsx                 # Role-based redirect to dashboard home
│   │
│   ├── admin/                   # Super Admin
│   │   ├── page.tsx             # Admin overview
│   │   ├── cms/
│   │   │   ├── pages/
│   │   │   ├── menus/
│   │   │   ├── settings/
│   │   │   ├── email-templates/
│   │   │   └── pdf-templates/
│   │   ├── users/
│   │   ├── roles/
│   │   ├── feature-flags/
│   │   ├── audit-logs/
│   │   └── institute/
│   │
│   ├── students/                # Shared routes, permission-gated UI
│   ├── staff/
│   ├── academics/
│   ├── attendance/
│   ├── examinations/
│   ├── fees/
│   ├── library/
│   ├── inventory/
│   ├── transport/
│   ├── hostel/
│   ├── communication/
│   ├── reports/
│   └── settings/                # User profile settings
│
├── layout.tsx                   # Root: fonts, providers, metadata
├── providers.tsx                # Theme, auth, query, toast
├── globals.css
└── middleware.ts                # Auth + role routing
```

### Middleware Logic

```
Request → Check access_token cookie/header
       → Unauthenticated + protected route → /login?redirect=...
       → Authenticated + /login → redirect to role dashboard
       → Check route permission against user.permissions
       → Forbidden → /dashboard/unauthorized
```

---

## 3. Layout System

### 3.1 Layout Hierarchy

```
RootLayout
├── ThemeProvider (dark/light from site_settings)
├── AuthProvider
├── QueryClientProvider (TanStack Query)
├── ToastProvider
└── children

PublicLayout
├── PublicHeader (CMS menu: location=header)
├── Main content
└── PublicFooter (CMS menu: location=footer)

DashboardLayout
├── Sidebar (CMS menu: location=sidebar, filtered by permissions)
├── TopHeader
│   ├── Breadcrumbs (auto-generated from route)
│   ├── GlobalSearch
│   ├── NotificationBell (Socket.io)
│   └── UserMenu
├── MainContent (scrollable)
└── MobileBottomNav (md:hidden)
```

### 3.2 Responsive Breakpoints

| Token | Width | Usage |
|-------|-------|-------|
| `sm` | 640px | Stack forms |
| `md` | 768px | Sidebar collapses to drawer |
| `lg` | 1024px | Full sidebar visible |
| `xl` | 1280px | Wide data tables |
| `2xl` | 1536px | Dashboard multi-column |

### 3.3 Sidebar Behavior

- **Desktop (lg+)**: Fixed 260px sidebar, collapsible to 72px icon-only
- **Tablet (md)**: Overlay drawer triggered by hamburger
- **Mobile**: Bottom navigation for top 5 menu items + drawer for rest
- Menu items fetched from `/api/v1/cms/menus/sidebar` filtered by user permissions

---

## 4. Dashboard Structure by Role

### Super Admin Dashboard

```
┌─────────────────────────────────────────────────────────────┐
│  Institute Overview                              [Date Range]│
├──────────┬──────────┬──────────┬──────────┬─────────────────┤
│ Students │  Staff   │ Revenue  │ Attendance│ Pending Actions│
│   1,240  │    86    │ ₹12.4L   │   94.2%  │      12        │
├──────────┴──────────┴──────────┴──────────┴─────────────────┤
│  ┌─────────────────────────┐  ┌─────────────────────────┐  │
│  │  Enrollment Trend        │  │  Fee Collection          │  │
│  │  (Chart.js Line)         │  │  (Chart.js Bar)          │  │
│  └─────────────────────────┘  └─────────────────────────┘  │
│  ┌─────────────────────────┐  ┌─────────────────────────┐  │
│  │  Recent Admissions       │  │  System Activity         │  │
│  │  (DataTable)             │  │  (Audit feed)            │  │
│  └─────────────────────────┘  └─────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Quick Actions: CMS | Users | Reports | Settings      │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Role Dashboard Widgets (Configurable)

Widgets stored in `dashboard_widgets` site setting; Super Admin can reorder/show/hide per role.

| Role | Primary Widgets |
|------|----------------|
| Super Admin | Institute stats, revenue, enrollment, audit feed |
| Principal | Attendance overview, exam results, staff summary |
| Teacher | Today's timetable, class attendance, pending marks |
| Student | Timetable, attendance %, fee status, results |
| Parent | Children overview, fee dues, attendance alerts |
| Accountant | Collections today, pending invoices, overdue |
| Librarian | Issues today, overdue books, catalog stats |

---

## 5. Reusable Component Library

### 5.1 Package Structure (`packages/ui`)

```
packages/ui/src/
├── components/
│   ├── primitives/              # Shadcn base (Button, Input, Dialog...)
│   ├── data-display/
│   │   ├── DataTable.tsx        # Sortable, filterable, paginated table
│   │   ├── StatCard.tsx         # Dashboard metric card
│   │   ├── StatusBadge.tsx      # Active/Inactive/Pending badges
│   │   ├── EmptyState.tsx
│   │   ├── InfoCard.tsx
│   │   └── Timeline.tsx
│   ├── forms/
│   │   ├── FormField.tsx        # Label + input + error wrapper
│   │   ├── FormSelect.tsx
│   │   ├── FormDatePicker.tsx
│   │   ├── FormFileUpload.tsx   # Cloudinary upload integration
│   │   ├── FormRichText.tsx     # CMS content editor
│   │   └── FormSection.tsx      # Grouped form sections
│   ├── layout/
│   │   ├── PageHeader.tsx       # Title + description + actions slot
│   │   ├── PageContainer.tsx    # Consistent max-width + padding
│   │   ├── Section.tsx
│   │   └── Grid.tsx             # Responsive grid helper
│   ├── feedback/
│   │   ├── ConfirmDialog.tsx
│   │   ├── LoadingSpinner.tsx
│   │   ├── SkeletonLoader.tsx
│   │   └── ErrorBoundary.tsx
│   ├── navigation/
│   │   ├── Breadcrumbs.tsx
│   │   ├── Tabs.tsx
│   │   └── Pagination.tsx
│   └── charts/
│       ├── LineChart.tsx        # Chart.js wrapper
│       ├── BarChart.tsx
│       ├── PieChart.tsx
│       └── ChartContainer.tsx   # Responsive chart wrapper
├── hooks/
│   ├── useMediaQuery.ts
│   └── useDebounce.ts
└── lib/
    └── cn.ts                    # clsx + tailwind-merge
```

### 5.2 Component API Standards

Every reusable component follows:

```typescript
interface ComponentProps {
  className?: string;           // Always accept className override
  children?: React.ReactNode;
  // ... specific props with JSDoc
}
```

- **Composition over configuration**: Use slots (`actions`, `footer`) not boolean prop explosion
- **Accessible**: ARIA labels, keyboard navigation, focus management
- **Animated**: Framer Motion for page transitions, modal enter/exit, list stagger

### 5.3 DataTable Specification

Standard table used across all list pages:

| Feature | Detail |
|---------|--------|
| Sorting | Column header click; server-side sort param |
| Filtering | Column filters + global search |
| Pagination | Server-side; page size selector |
| Selection | Bulk action checkbox (when permitted) |
| Actions | Row action menu (view, edit, delete) |
| Export | CSV/PDF button (permission-gated) |
| Empty | EmptyState component with action |
| Loading | Skeleton rows |
| Responsive | Horizontal scroll on mobile; priority columns |

---

## 6. State Management

| State Type | Tool | Scope |
|------------|------|-------|
| Server data | TanStack Query | API responses, cache, refetch |
| Auth session | Zustand + cookie | User, tokens, permissions |
| UI state | React useState/useReducer | Modals, form steps, local UI |
| Theme | next-themes | Dark/light mode |
| Real-time | Socket.io + Query invalidation | Notifications, live updates |

### TanStack Query Key Convention

```
['students', { page, filters }]           # List
['students', studentId]                   # Detail
['cms', 'settings']                     # Site settings
['dashboard', role, 'stats']            # Dashboard widgets
```

---

## 7. API Client Architecture

```
lib/api-client.ts
├── createApiClient()           # Base fetch with interceptors
├── authInterceptor             # Attach Bearer token
├── refreshInterceptor          # 401 → refresh → retry
├── errorHandler                # Parse error envelope
└── typed endpoints:
    api.students.list(params)
    api.students.get(id)
    api.cms.settings.get()
```

- All API calls go through typed client — no raw fetch in components
- Types imported from `@rs-digital/shared`
- Optimistic updates for non-critical mutations

---

## 8. Form Architecture

Forms use **React Hook Form + Zod resolver** with shared schemas:

```
User fills form
     │
     ▼
Client-side Zod validation (shared schema)
     │
     ▼
Submit → API client → Server Zod validation
     │
     ├── Success → Toast + redirect/invalidatel
     └── Error → Map server errors to form fields
```

### Form Page Pattern

```
PageHeader (title + back + save button)
FormSection (Personal Information)
  FormField, FormSelect, FormDatePicker...
FormSection (Contact Details)
  ...
StickyFormActions (Save / Cancel) on mobile
```

---

## 9. Page Templates

Every CRUD module uses one of these templates:

| Template | Used For |
|----------|----------|
| `ListPageTemplate` | Index pages with DataTable |
| `DetailPageTemplate` | View single record with tabs |
| `FormPageTemplate` | Create/edit forms |
| `ReportPageTemplate` | Filters + chart + export |
| `SettingsPageTemplate` | Key-value settings groups |

Templates live in `apps/web/src/components/templates/`.

---

## 10. Animation Guidelines (Framer Motion)

| Element | Animation |
|---------|-----------|
| Page transition | Fade + slide up (200ms) |
| Sidebar | Width transition (300ms ease) |
| Modal | Scale + fade |
| List items | Stagger children (50ms delay) |
| Stat cards | Count-up on mount |
| Toast | Slide in from top-right |

Keep animations subtle — enterprise UX, not marketing site.

---

## 11. Theming & Branding

Branding loaded from CMS site settings at app init:

```typescript
interface SiteBranding {
  siteName: string;
  logoUrl: string;
  faviconUrl: string;
  primaryColor: string;    // HSL values
  accentColor: string;
  fontFamily: string;
}
```

Applied via CSS variables:

```css
:root {
  --primary: var(--brand-primary, 222.2 47.4% 11.2%);
  --accent: var(--brand-accent, 210 40% 96.1%);
}
```

Super Admin changes colors in CMS → CSS variables update → entire app re-themes without redeploy.

---

## 12. Permission-Aware UI

```typescript
// hooks/use-permissions.ts
const { can } = usePermissions();
can('students.create')  // boolean

// Usage in JSX
{can('students.create') && <Button>Add Student</Button>}

// Route-level: middleware checks permission slug mapped to routes
// Component-level: conditional render
// API-level: server always re-validates (UI gating is UX only)
```

---

## 13. Error & Loading UX

| State | Component |
|-------|-----------|
| Page loading | Full-page SkeletonLoader |
| Section loading | Inline skeleton |
| Error (fetch) | ErrorBoundary with retry button |
| Empty data | EmptyState with contextual action |
| 403 | Unauthorized page with back link |
| 404 | Not found page |
| Offline | Toast warning + retry queue |

---

## 14. SEO & Metadata (Public Pages)

CMS pages generate dynamic metadata:

```typescript
export async function generateMetadata({ params }): Promise<Metadata> {
  const page = await api.cms.pages.get(params.slug);
  return { title: page.meta.title, description: page.meta.description };
}
```

Dashboard routes: `noindex, nofollow`.

---

## 15. Performance Targets

| Metric | Target |
|--------|--------|
| LCP | < 2.5s |
| FID | < 100ms |
| CLS | < 0.1 |
| Bundle (dashboard) | < 300KB gzipped initial |
| API cache | TanStack Query staleTime per resource type |

Strategies: RSC for static shells, dynamic import for charts/editors, image optimization via Next.js Image + Cloudinary transforms.
