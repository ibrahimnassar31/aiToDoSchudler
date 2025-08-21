import { z } from 'zod';

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId');

export const createTaskSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(5000).optional(),
  projectId: objectId.optional(),
  labels: z.array(z.string().min(1).max(30)).optional().default([]),
  importance: z.number().int().min(1).max(5).default(3),
  difficulty: z.number().int().min(1).max(5).default(3),
  estimateMinutes: z.number().int().min(1).max(1440).default(30),
  dueAt: z.coerce.date().optional(),
  dependsOn: z.array(objectId).optional().default([]),
  manualPriority: z.number().min(0).max(1).optional(),
  status: z.enum(['todo','in_progress','done']).optional()
});

export const updateTaskSchema = createTaskSchema.partial();

export const listTasksQuerySchema = z.object({
  status: z.enum(['todo','in_progress','done']).optional(),
  label: z.string().optional(),
  q: z.string().optional(),
  dueBefore: z.coerce.date().optional(),
  dueAfter: z.coerce.date().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  page: z.coerce.number().int().min(1).default(1)
});
