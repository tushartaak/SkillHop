import { z } from 'zod';
import { SkillLevel, UserSkillType } from '../types/index.js';

export const registerSchema = z.object({
  email: z.string().email('Please enter a valid email address').toLowerCase().trim(),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(100, 'Password is too long'),
  fullName: z.string().min(2, 'Name must be at least 2 characters').max(100).trim(),
  bio: z.string().max(500, 'Bio cannot exceed 500 characters').optional().or(z.literal('')),
  location: z.string().max(100).optional().or(z.literal('')),
  avatarUrl: z.string().url().optional().or(z.literal('')),
});

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address').toLowerCase().trim(),
  password: z.string().min(1, 'Password is required'),
});

export const updateProfileSchema = z.object({
  fullName: z.string().min(2).max(100).trim().optional(),
  bio: z.string().max(500).optional(),
  location: z.string().max(100).optional(),
  avatarUrl: z.string().url().optional().or(z.literal('')),
});

export const createUserSkillSchema = z.object({
  skillId: z.string().min(1).optional(),
  skillName: z.string().min(2).max(50).optional(),
  categoryId: z.string().min(1).optional(),
  type: z.nativeEnum(UserSkillType),
  experienceLevel: z.nativeEnum(SkillLevel),
  yearsOfExperience: z.number().min(0).max(50).optional(),
  notes: z.string().max(300).optional(),
}).refine(
  (data: any) => !!data.skillId || (!!data.skillName && !!data.categoryId),
  'Either an existing skillId or a new skillName with categoryId must be provided'
);

export const availabilitySchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Format must be HH:MM'),
  endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Format must be HH:MM'),
  slotDurationMinutes: z.number().int().refine((val: number) => [15, 30, 45, 60].includes(val), {
    message: 'Slot duration must be 15, 30, 45, or 60 minutes',
  }),
  isActive: z.boolean().default(true),
}).refine((data: any) => data.startTime < data.endTime, {
  message: 'Start time must be before end time',
  path: ['startTime'],
});

export const createBookingSchema = z.object({
  teacherId: z.string().min(1, 'Invalid teacher ID'),
  skillId: z.string().min(1, 'Invalid skill ID'),
  scheduledStartTime: z.string().datetime('Valid ISO-8601 date string required'),
  durationMinutes: z.number().int().refine((val: number) => [15, 30, 45, 60].includes(val), {
    message: 'Duration must be 15, 30, 45, or 60 minutes',
  }),
  notes: z.string().max(500).optional(),
});

export const createReviewSchema = z.object({
  sessionId: z.string().min(1, 'Invalid session ID'),
  rating: z.number().int().min(1).max(5, 'Rating must be between 1 and 5 stars'),
  comment: z.string().max(1000).optional(),
});

export const adminAdjustmentSchema = z.object({
  userId: z.string().min(1, 'Invalid user ID'),
  amount: z.number().int().refine((val: number) => val !== 0, 'Amount cannot be zero'),
  description: z.string().min(5, 'Description of reason required').max(255),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type CreateUserSkillInput = z.infer<typeof createUserSkillSchema>;
export type AvailabilityInput = z.infer<typeof availabilitySchema>;
export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type AdminAdjustmentInput = z.infer<typeof adminAdjustmentSchema>;
