import { z } from 'zod';

export const prioritizeSchema = z.object({
  top: z.coerce.number().int().min(1).max(100).default(10),
  energy: z.enum(['low','normal','high']).optional(),
  now: z.string().datetime().optional()
});

export const scheduleGenerateSchema = z.object({
  range: z.enum(['day','week']).default('day'),
  startAt: z.string().datetime().optional(),
  maxSessionMinutes: z.coerce.number().int().min(15).max(180).default(50),
  gapMinutes: z.coerce.number().int().min(0).max(30).default(5),
  energy: z.enum(['low','normal','high']).optional()
});

// NEW: schema لتقسيم المهمة
export const breakdownSchema = z.object({
  granularity: z.enum(['coarse','medium','fine']).default('medium'),
  language: z.enum(['ar','en']).default('ar'),
  maxSubtasks: z.coerce.number().int().min(2).max(12).default(7)
});
