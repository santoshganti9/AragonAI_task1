import { z } from 'zod';

export const listTasksParams = z.object({
  id: z.string().min(1), // board id
});

export const listTasksQuery = z.object({
  status: z.string().min(1).optional(),
});

export const createTaskBody = z.object({
  boardId: z.string().min(1),
  title: z.string().min(1),
  content: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  // choose column by either direct columnId or by status name
  columnId: z.string().min(1).optional(),
  status: z.string().min(1).optional(),
});

export const updateTaskParams = z.object({ id: z.string().min(1) });

export const updateTaskBody = z.object({
  title: z.string().min(1).optional(),
  content: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
  columnId: z.string().min(1).optional(),
  status: z.string().min(1).optional(),
  order: z.number().int().min(0).optional(),
});

export const moveTaskParams = z.object({ id: z.string().min(1) });
export const moveTaskBody = z.object({
  fromColumnId: z.string().min(1),
  toColumnId: z.string().min(1),
  newOrder: z.number().int().min(0),
});
