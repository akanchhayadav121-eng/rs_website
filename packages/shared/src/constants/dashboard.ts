import { ROLES, type RoleSlug } from '../constants';

/** Default landing path per role (Phase 1 empty dashboards). */
export const ROLE_DASHBOARD_PATHS: Record<RoleSlug, string> = {
  [ROLES.SUPER_ADMIN]: '/dashboard',
  [ROLES.ADMIN]: '/dashboard',
  [ROLES.PRINCIPAL]: '/dashboard/principal',
  [ROLES.TEACHER]: '/dashboard/teacher',
  [ROLES.STUDENT]: '/dashboard/student',
  [ROLES.PARENT]: '/dashboard/parent',
  [ROLES.ACCOUNTANT]: '/dashboard/accountant',
  [ROLES.LIBRARIAN]: '/dashboard/librarian',
  [ROLES.RECEPTIONIST]: '/dashboard/receptionist',
  [ROLES.FRANCHISE_ADMIN]: '/dashboard/franchise',
};

/** Highest-priority role wins when a user has multiple roles. */
export const ROLE_DASHBOARD_PRIORITY: RoleSlug[] = [
  ROLES.SUPER_ADMIN,
  ROLES.ADMIN,
  ROLES.FRANCHISE_ADMIN,
  ROLES.PRINCIPAL,
  ROLES.ACCOUNTANT,
  ROLES.LIBRARIAN,
  ROLES.RECEPTIONIST,
  ROLES.TEACHER,
  ROLES.STUDENT,
  ROLES.PARENT,
];

/** Admin section routes → required permission slug. */
export const ADMIN_ROUTE_PERMISSIONS: Record<string, string> = {
  '/dashboard/admin/settings': 'cms.settings',
  '/dashboard/admin/pages': 'cms.pages',
  '/dashboard/admin/menus': 'cms.menus',
  '/dashboard/admin/banners': 'cms.banners',
  '/dashboard/admin/courses': 'cms.courses',
  '/dashboard/admin/users': 'users.list',
  '/dashboard/admin/students': 'students.list',
  '/dashboard/admin/roles': 'roles.manage',
  '/dashboard/admin/email-templates': 'cms.email-templates',
  '/dashboard/admin/whatsapp': 'cms.whatsapp',
  '/dashboard/admin/feature-flags': 'settings.feature-flags',
  '/dashboard/admin/audit-logs': 'audit.view',
};

export function getDefaultDashboardPath(roles: string[]): string {
  for (const role of ROLE_DASHBOARD_PRIORITY) {
    if (roles.includes(role)) {
      return ROLE_DASHBOARD_PATHS[role];
    }
  }
  return '/dashboard';
}

export function getAdminRoutePermission(pathname: string): string | null {
  if (pathname.startsWith('/dashboard/admin/pages/new')) return 'cms.pages';
  if (/^\/dashboard\/admin\/pages\/[^/]+\/edit$/.test(pathname)) return 'cms.pages';

  for (const [route, permission] of Object.entries(ADMIN_ROUTE_PERMISSIONS)) {
    if (pathname === route || pathname.startsWith(`${route}/`)) {
      return permission;
    }
  }
  return null;
}

export function hasPermission(userPermissions: string[], required: string): boolean {
  if (userPermissions.includes(required)) return true;
  const module = required.split('.')[0];
  return userPermissions.includes(`${module}.*`);
}
