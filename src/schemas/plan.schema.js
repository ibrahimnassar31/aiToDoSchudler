import { z } from 'zod';

export const listPlansQuerySchema = z.object({
  range: z.enum(['day','week']).optional(),
  startAt: z.string().datetime().optional(),
  endAt: z.string().datetime().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  page: z.coerce.number().int().min(1).default(1)
});
