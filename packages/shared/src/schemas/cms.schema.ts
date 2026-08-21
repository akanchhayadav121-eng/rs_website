import { z } from 'zod';

export const updateSiteSettingsSchema = z.record(
  z.string(),
  z.union([z.string(), z.number(), z.boolean(), z.record(z.unknown())]),
);

export const createCmsPageSchema = z.object({
  slug: z
    .string()
    .min(1)
    .max(200)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase with hyphens'),
  title: z.string().min(1).max(300),
  content: z.record(z.unknown()).optional(),
  metaTitle: z.string().max(200).optional(),
  metaDescription: z.string().max(500).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
});

export const updateCmsPageSchema = createCmsPageSchema.partial();

export const menuItemSchema = z.object({
  id: z.string().uuid().optional(),
  label: z.string().min(1).max(100),
  url: z.string().max(500),
  icon: z.string().max(50).optional(),
  order: z.number().int().min(0).default(0),
  parentId: z.string().uuid().nullable().optional(),
  permissionSlug: z.string().optional(),
  isExternal: z.boolean().default(false),
});

export const updateMenuSchema = z.object({
  items: z.array(menuItemSchema),
});

export const createBannerSchema = z.object({
  title: z.string().min(1).max(200),
  subtitle: z.string().max(500).optional(),
  imageUrl: z.string().url(),
  linkUrl: z.string().max(500).optional(),
  order: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const updateBannerSchema = createBannerSchema.partial();

export const createCourseSchema = z.object({
  name: z.string().min(1).max(200),
  slug: z
    .string()
    .min(1)
    .max(200)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().max(5000).optional(),
  duration: z.string().max(100).optional(),
  fee: z.number().min(0).optional(),
  imageUrl: z.string().url().optional(),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  order: z.number().int().min(0).default(0),
});

export const updateCourseSchema = createCourseSchema.partial();

export const updateEmailTemplateSchema = z.object({
  subject: z.string().min(1).max(500),
  bodyHtml: z.string().min(1),
  isActive: z.boolean().optional(),
});

export const updateWhatsAppConfigSchema = z.object({
  provider: z.enum(['twilio', 'meta', 'generic']).default('generic'),
  apiUrl: z.string().url().optional(),
  apiKey: z.string().optional(),
  phoneNumberId: z.string().optional(),
  isEnabled: z.boolean().default(false),
  templates: z.record(z.string()).optional(),
});

export type UpdateSiteSettingsDto = z.infer<typeof updateSiteSettingsSchema>;
export type CreateCmsPageDto = z.infer<typeof createCmsPageSchema>;
export type UpdateCmsPageDto = z.infer<typeof updateCmsPageSchema>;
export type UpdateMenuDto = z.infer<typeof updateMenuSchema>;
export type CreateBannerDto = z.infer<typeof createBannerSchema>;
export type UpdateBannerDto = z.infer<typeof updateBannerSchema>;
export type CreateCourseDto = z.infer<typeof createCourseSchema>;
export type UpdateCourseDto = z.infer<typeof updateCourseSchema>;
export type UpdateEmailTemplateDto = z.infer<typeof updateEmailTemplateSchema>;
export type UpdateWhatsAppConfigDto = z.infer<typeof updateWhatsAppConfigSchema>;
