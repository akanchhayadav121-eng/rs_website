import { z } from 'zod';

export const createStudentSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().max(20).optional(),
  dateOfBirth: z.string().datetime().optional().or(z.literal('')),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
  address: z.record(z.unknown()).optional(),
  guardianName: z.string().max(100).optional(),
  guardianPhone: z.string().max(20).optional(),
  branchId: z.string().uuid().optional(),
  courseId: z.string().uuid().optional(),
  batchName: z.string().max(100).optional(),
  rollNo: z.string().max(50).optional(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'GRADUATED', 'DROPPED']).optional(),
});

export const updateStudentSchema = createStudentSchema.partial();

export const onlineAdmissionSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.string().email(),
  phone: z.string().min(10).max(20),
  dateOfBirth: z.string().optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
  address: z.record(z.unknown()).optional(),
  guardianName: z.string().max(100).optional(),
  guardianPhone: z.string().max(20).optional(),
  courseId: z.string().uuid().optional(),
  preferredBatch: z.string().max(100).optional(),
});

export const verifyStudentSchema = z.object({
  code: z.string().min(4).max(64),
});

export const verifyCertificateSchema = z.object({
  code: z.string().min(4).max(64),
});

export type CreateStudentDto = z.infer<typeof createStudentSchema>;
export type UpdateStudentDto = z.infer<typeof updateStudentSchema>;
export type OnlineAdmissionDto = z.infer<typeof onlineAdmissionSchema>;
