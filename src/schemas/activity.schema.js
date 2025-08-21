import { z } from 'zod';

export const listActivityQuerySchema = z.object({
  type: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(30),
  page: z.coerce.number().int().min(1).default(1)
});
