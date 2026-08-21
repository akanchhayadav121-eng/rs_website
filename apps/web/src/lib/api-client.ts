const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public details?: Array<{ field: string; message: string }>,
  ) {
    super(message);
  }
}

let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

async function refreshAccessToken(): Promise<string | null> {
  try {
    const res = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });
    if (!res.ok) return null;
    const json = await res.json();
    accessToken = json.data.accessToken;
    return accessToken;
  } catch {
    return null;
  }
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  let res = await fetch(`${API_URL}${path}`, { ...options, headers, credentials: 'include' });

  if (res.status === 401 && accessToken) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      headers.Authorization = `Bearer ${newToken}`;
      res = await fetch(`${API_URL}${path}`, { ...options, headers, credentials: 'include' });
    }
  }

  const json = await res.json();

  if (!res.ok || !json.success) {
    throw new ApiError(json.error?.code || 'ERROR', json.error?.message || 'Request failed', json.error?.details);
  }

  if (json.pagination) {
    return { data: json.data, pagination: json.pagination } as T;
  }

  return json.data as T;
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      apiFetch<{ user: AuthUser; accessToken: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    logout: () => apiFetch('/auth/logout', { method: 'POST' }),
    me: () => apiFetch<AuthUser>('/auth/me'),
    forgotPassword: (email: string) =>
      apiFetch<{ message: string }>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      }),
    resetPassword: (token: string, password: string) =>
      apiFetch<{ message: string }>('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, password }),
      }),
    changePassword: (currentPassword: string, newPassword: string) =>
      apiFetch<{ message: string }>('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      }),
  },
  public: {
    settings: () => apiFetch<Record<string, Record<string, unknown>>>('/public/settings'),
    menu: (location: string) => apiFetch<{ items: MenuItem[] }>(`/public/menus/${location}`),
    banners: () => apiFetch<Banner[]>('/public/banners'),
    courses: () => apiFetch<Course[]>('/public/courses'),
    page: (slug: string) => apiFetch<CmsPage>(`/public/pages/${slug}`),
  },
  cms: {
    settings: () => apiFetch<Record<string, Record<string, unknown>>>('/cms/settings'),
    updateSettings: (data: Record<string, unknown>) =>
      apiFetch('/cms/settings', { method: 'PUT', body: JSON.stringify(data) }),
    pages: () => apiFetch<CmsPage[]>('/cms/pages'),
    getPage: (slug: string) => apiFetch<CmsPage>(`/cms/pages/${slug}`),
    createPage: (data: unknown) => apiFetch('/cms/pages', { method: 'POST', body: JSON.stringify(data) }),
    updatePage: (slug: string, data: unknown) =>
      apiFetch(`/cms/pages/${slug}`, { method: 'PUT', body: JSON.stringify(data) }),
    deletePage: (slug: string) => apiFetch(`/cms/pages/${slug}`, { method: 'DELETE' }),
    menu: (location: string) => apiFetch<{ items: MenuItem[] }>(`/cms/menus/${location}`),
    updateMenu: (location: string, items: unknown[]) =>
      apiFetch(`/cms/menus/${location}`, { method: 'PUT', body: JSON.stringify({ items }) }),
    banners: () => apiFetch<Banner[]>('/cms/banners'),
    createBanner: (data: unknown) => apiFetch('/cms/banners', { method: 'POST', body: JSON.stringify(data) }),
    courses: () => apiFetch<Course[]>('/cms/courses'),
    createCourse: (data: unknown) => apiFetch('/cms/courses', { method: 'POST', body: JSON.stringify(data) }),
    updateCourse: (id: string, data: unknown) =>
      apiFetch(`/cms/courses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteCourse: (id: string) => apiFetch(`/cms/courses/${id}`, { method: 'DELETE' }),
    emailTemplates: () => apiFetch<EmailTemplate[]>('/cms/email-templates'),
    updateEmailTemplate: (slug: string, data: unknown) =>
      apiFetch(`/cms/email-templates/${slug}`, { method: 'PUT', body: JSON.stringify(data) }),
    whatsapp: () => apiFetch<WhatsAppConfig>('/cms/whatsapp'),
    updateWhatsapp: (data: unknown) =>
      apiFetch('/cms/whatsapp', { method: 'PUT', body: JSON.stringify(data) }),
    featureFlags: () => apiFetch<FeatureFlag[]>('/cms/feature-flags'),
    updateFeatureFlag: (key: string, enabled: boolean) =>
      apiFetch(`/cms/feature-flags/${key}`, { method: 'PUT', body: JSON.stringify({ enabled }) }),
  },
  users: {
    list: (params?: Record<string, string>) =>
      apiFetch<PaginatedUsers>(`/users?${new URLSearchParams(params).toString()}`),
    get: (id: string) => apiFetch<UserDetail>(`/users/${id}`),
    create: (data: unknown) => apiFetch('/users', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: unknown) =>
      apiFetch(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => apiFetch(`/users/${id}`, { method: 'DELETE' }),
    updateProfile: (data: unknown) =>
      apiFetch('/users/me/profile', { method: 'PUT', body: JSON.stringify(data) }),
  },
  rbac: {
    roles: () => apiFetch<RoleRow[]>('/roles'),
    permissions: () => apiFetch<Record<string, PermissionRow[]>>('/roles/permissions'),
    createRole: (data: unknown) => apiFetch('/roles', { method: 'POST', body: JSON.stringify(data) }),
    updateRolePermissions: (id: string, permissionSlugs: string[]) =>
      apiFetch(`/roles/${id}/permissions`, {
        method: 'PUT',
        body: JSON.stringify({ permissionSlugs }),
      }),
  },
  audit: {
    list: (params?: Record<string, string>) =>
      apiFetch<PaginatedAudit>(`/audit-logs?${new URLSearchParams(params).toString()}`),
  },
  notifications: {
    list: () => apiFetch<AppNotification[]>('/notifications'),
    unreadCount: () => apiFetch<number>('/notifications/unread-count'),
    markRead: (id: string) => apiFetch(`/notifications/${id}/read`, { method: 'PUT' }),
    markAllRead: () => apiFetch('/notifications/read-all', { method: 'PUT' }),
  },
  students: {
    list: (params?: Record<string, string>) =>
      apiFetch<PaginatedStudents>(`/students?${new URLSearchParams(params).toString()}`),
    get: (id: string) => apiFetch<StudentRow>(`/students/${id}`),
    create: (data: unknown) => apiFetch('/students', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: unknown) =>
      apiFetch(`/students/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => apiFetch(`/students/${id}`, { method: 'DELETE' }),
    pendingAdmissions: () => apiFetch<AdmissionRow[]>('/students/admissions/pending'),
    approveAdmission: (id: string) => apiFetch(`/students/admissions/${id}/approve`, { method: 'POST' }),
  },
  publicContent: {
    gallery: () => apiFetch<GalleryItem[]>('/public/gallery'),
    events: () => apiFetch<EventItem[]>('/public/events'),
    event: (slug: string) => apiFetch<EventItem>(`/public/events/${slug}`),
    blog: () => apiFetch<BlogPostSummary[]>('/public/blog'),
    blogPost: (slug: string) => apiFetch<BlogPost>(`/public/blog/${slug}`),
    verifyStudent: (code: string) =>
      apiFetch<StudentVerifyResult>('/public/verify/student', { method: 'POST', body: JSON.stringify({ code }) }),
    verifyCertificate: (code: string) =>
      apiFetch<CertificateVerifyResult>('/public/verify/certificate', { method: 'POST', body: JSON.stringify({ code }) }),
    submitAdmission: (data: unknown) =>
      apiFetch('/public/admissions', { method: 'POST', body: JSON.stringify(data) }),
  },
};

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  instituteId: string;
  branchId: string | null;
  roles: string[];
  permissions: string[];
}

export interface MenuItem {
  id: string;
  label: string;
  url: string;
  icon: string | null;
  isExternal: boolean;
  children?: MenuItem[];
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  linkUrl: string | null;
}

export interface Course {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  duration: string | null;
  fee: number | null;
  imageUrl: string | null;
  isFeatured: boolean;
}

export interface CmsPage {
  id: string;
  slug: string;
  title: string;
  content: Record<string, unknown>;
  status: string;
  metaTitle: string | null;
  metaDescription: string | null;
}

export interface EmailTemplate {
  id: string;
  slug: string;
  name: string;
  subject: string;
  bodyHtml: string;
  isActive: boolean;
}

export interface WhatsAppConfig {
  provider: string;
  apiUrl: string | null;
  apiKey: string | null;
  phoneNumberId: string | null;
  isEnabled: boolean;
}

export interface FeatureFlag {
  id: string;
  key: string;
  name: string;
  enabled: boolean;
}

interface PaginatedUsers {
  data: UserRow[];
  pagination: { page: number; total: number; totalPages: number };
}

interface PaginatedAudit {
  data: AuditRow[];
  pagination: { page: number; total: number; totalPages: number };
}

export interface UserRow {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  status: string;
  roles: Array<{ id: string; name: string; slug: string }>;
}

export interface UserDetail extends UserRow {
  branchId: string | null;
  avatarUrl: string | null;
}

export interface RoleRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isSystem: boolean;
  permissions: Array<{ permission: PermissionRow }>;
  _count: { users: number };
}

export interface PermissionRow {
  id: string;
  module: string;
  action: string;
  slug: string;
  description: string | null;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  createdAt: string;
}

export interface AuditRow {
  id: string;
  action: string;
  entity: string;
  entityId: string | null;
  createdAt: string;
  user: { firstName: string; lastName: string; email: string } | null;
}

export interface StudentRow {
  id: string;
  admissionNo: string;
  rollNo: string | null;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  status: string;
  batchName: string | null;
  verifyCode: string;
  course: { id: string; name: string; slug?: string } | null;
  branch: { id: string; name: string; code?: string } | null;
}

interface PaginatedStudents {
  data: StudentRow[];
  pagination: { page: number; total: number; totalPages: number };
}

export interface AdmissionRow {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: string;
  createdAt: string;
  course: { name: string } | null;
}

export interface GalleryItem {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string;
  category: string | null;
}

export interface EventItem {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  location: string | null;
  startDate: string;
  endDate: string | null;
  imageUrl: string | null;
}

export interface BlogPostSummary {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  imageUrl: string | null;
  author: string | null;
  publishedAt: string | null;
}

export interface BlogPost extends BlogPostSummary {
  content: string;
}

export interface StudentVerifyResult {
  admissionNo: string;
  name: string;
  course: string | null;
  branch: string | null;
  institute: string;
  status: string;
  batchName: string | null;
}

export interface CertificateVerifyResult {
  certificateNo: string;
  studentName: string;
  courseName: string;
  issueDate: string;
  status: string;
}
