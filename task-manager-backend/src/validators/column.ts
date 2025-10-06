import { z } from 'zod';

export const createColumnParams = z.object({
  id: z.string().min(1), // board id
});

export const createColumnBody = z.object({
  name: z.string().min(1, 'name is required'),
  order: z.number().int().min(0).optional(),
});

export const updateColumnParams = z.object({
  id: z.string().min(1), // column id
});

export const updateColumnBody = z.object({
  name: z.string().min(1).optional(),
  order: z.number().int().min(0).optional(),
});

export type CreateColumnBody = z.infer<typeof createColumnBody>;
export type UpdateColumnBody = z.infer<typeof updateColumnBody>;
