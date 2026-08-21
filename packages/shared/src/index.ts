export * from './constants';
export * from './constants/dashboard';
export * from './schemas/auth.schema';
export * from './schemas/user.schema';
export * from './schemas/cms.schema';
export * from './schemas/rbac.schema';
export * from './schemas/student.schema';

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  meta: {
    timestamp: string;
    requestId: string;
  };
}

export interface PaginatedResponse<T = unknown> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Array<{ field: string; message: string }>;
  };
  meta: {
    timestamp: string;
    requestId: string;
  };
}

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

export interface SiteBranding {
  siteName: string;
  tagline: string;
  logoUrl: string | null;
  faviconUrl: string | null;
  primaryColor: string;
  accentColor: string;
}

export interface SiteContact {
  email: string;
  phone: string;
  address: string;
  mapUrl: string | null;
}

export interface SiteSeo {
  metaTitle: string;
  metaDescription: string;
  ogImage: string | null;
}

export interface PublicSiteSettings {
  branding: SiteBranding;
  contact: SiteContact;
  seo: SiteSeo;
  social: Record<string, string>;
}

export interface CmsPagePublic {
  slug: string;
  title: string;
  content: Record<string, unknown>;
  metaTitle: string | null;
  metaDescription: string | null;
  publishedAt: string | null;
}

export interface MenuItemPublic {
  id: string;
  label: string;
  url: string;
  icon: string | null;
  isExternal: boolean;
  children: MenuItemPublic[];
}

export interface BannerPublic {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  linkUrl: string | null;
}

export interface CoursePublic {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  duration: string | null;
  fee: number | null;
  imageUrl: string | null;
  isFeatured: boolean;
}
