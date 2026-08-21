export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  PRINCIPAL: 'PRINCIPAL',
  TEACHER: 'TEACHER',
  STUDENT: 'STUDENT',
  PARENT: 'PARENT',
  ACCOUNTANT: 'ACCOUNTANT',
  LIBRARIAN: 'LIBRARIAN',
  RECEPTIONIST: 'RECEPTIONIST',
  FRANCHISE_ADMIN: 'FRANCHISE_ADMIN',
} as const;

export type RoleSlug = (typeof ROLES)[keyof typeof ROLES];

export const PERMISSIONS = {
  // Users & RBAC
  USERS_LIST: 'users.list',
  USERS_CREATE: 'users.create',
  USERS_UPDATE: 'users.update',
  USERS_DELETE: 'users.delete',
  ROLES_MANAGE: 'roles.manage',
  // CMS
  CMS_SETTINGS: 'cms.settings',
  CMS_PAGES: 'cms.pages',
  CMS_MENUS: 'cms.menus',
  CMS_BANNERS: 'cms.banners',
  CMS_COURSES: 'cms.courses',
  CMS_EMAIL_TEMPLATES: 'cms.email-templates',
  CMS_WHATSAPP: 'cms.whatsapp',
  // Institute
  INSTITUTE_MANAGE: 'institute.manage',
  BRANCHES_MANAGE: 'branches.manage',
  FRANCHISE_MANAGE: 'franchise.manage',
  // Students
  STUDENTS_LIST: 'students.list',
  STUDENTS_CREATE: 'students.create',
  STUDENTS_UPDATE: 'students.update',
  STUDENTS_DELETE: 'students.delete',
  STUDENTS_VERIFY: 'students.verify',
  // Staff / Teachers
  STAFF_LIST: 'staff.list',
  STAFF_CREATE: 'staff.create',
  STAFF_UPDATE: 'staff.update',
  STAFF_DELETE: 'staff.delete',
  // Library
  LIBRARY_MANAGE: 'library.manage',
  LIBRARY_SEATS: 'library.seats',
  // Fees
  FEES_MANAGE: 'fees.manage',
  FEES_COLLECT: 'fees.collect',
  // Exams
  EXAMS_MANAGE: 'exams.manage',
  EXAMS_ONLINE: 'exams.online',
  // Certificates
  CERTIFICATES_MANAGE: 'certificates.manage',
  CERTIFICATES_VERIFY: 'certificates.verify',
  // Reports
  REPORTS_VIEW: 'reports.view',
  REPORTS_EXPORT: 'reports.export',
  // Audit
  AUDIT_VIEW: 'audit.view',
  // Feature flags
  FEATURE_FLAGS: 'settings.feature-flags',
} as const;

export type PermissionSlug = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const USER_STATUS = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  SUSPENDED: 'SUSPENDED',
  PENDING: 'PENDING',
} as const;

export const CMS_PAGE_STATUS = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  ARCHIVED: 'ARCHIVED',
} as const;

export const MENU_LOCATIONS = {
  HEADER: 'header',
  FOOTER: 'footer',
  SIDEBAR: 'sidebar',
} as const;

export type MenuLocation = (typeof MENU_LOCATIONS)[keyof typeof MENU_LOCATIONS];

export const SITE_SETTING_GROUPS = {
  GENERAL: 'general',
  BRANDING: 'branding',
  CONTACT: 'contact',
  SEO: 'seo',
  THEME: 'theme',
  SOCIAL: 'social',
} as const;

export const FEATURE_MODULES = {
  WEBSITE: 'website',
  STUDENTS: 'students',
  LIBRARY: 'library',
  LIBRARY_SEATS: 'library_seats',
  FEES: 'fees',
  TEACHERS: 'teachers',
  FRANCHISE: 'franchise',
  CERTIFICATES: 'certificates',
  ONLINE_EXAM: 'online_exam',
  ADMIT_CARD: 'admit_card',
  ID_CARD: 'id_card',
  REPORTS: 'reports',
  WHATSAPP: 'whatsapp',
} as const;
