import { z } from 'zod';

export const createBoardBody = z.object({
  name: z.string().min(1, 'name is required'),
  columns: z.array(z.string().min(1)).optional(),
});

export const updateBoardParams = z.object({
  id: z.string().min(1),
});

export const updateBoardBody = z.object({
  name: z.string().min(1).optional(),
  columns: z.array(z.string().min(1)).optional(),
});

export type CreateBoardBody = z.infer<typeof createBoardBody>;
export type UpdateBoardBody = z.infer<typeof updateBoardBody>;
export type UpdateBoardParams = z.infer<typeof updateBoardParams>;
