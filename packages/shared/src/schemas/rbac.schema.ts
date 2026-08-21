import { z } from 'zod';

export const createRoleSchema = z.object({
  name: z.string().min(1).max(100),
  slug: z
    .string()
    .min(1)
    .max(100)
    .regex(/^[A-Z][A-Z0-9_]*$/, 'Slug must be SCREAMING_SNAKE_CASE'),
  description: z.string().max(500).optional(),
  permissionSlugs: z.array(z.string()).optional(),
});

export const updateRolePermissionsSchema = z.object({
  permissionSlugs: z.array(z.string()),
});

export type CreateRoleDto = z.infer<typeof createRoleSchema>;
export type UpdateRolePermissionsDto = z.infer<typeof updateRolePermissionsSchema>;

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export type PaginationDto = z.infer<typeof paginationSchema>;
