import { RequestHandler } from 'express';
import { prisma } from '../db/client.js';

// POST /api/boards/:id/columns  (id = boardId)
export const createColumn: RequestHandler = async (req, res, next) => {
  try {
    const { id: boardId } = req.params as { id: string };
    const { name, order } = req.body as { name: string; order?: number };

    const board = await prisma.board.findUnique({ where: { id: boardId }, select: { id: true } });
    if (!board) return next({ status: 404, message: 'Board not found' });

    const count = await prisma.column.count({ where: { boardId } });
    const newOrder = typeof order === 'number' ? order : count;

    const col = await prisma.column.create({
      data: { name, order: newOrder, boardId },
    });

    res.status(201).json(col);
  } catch (err) {
    next(err);
  }
};

// PUT /api/columns/:id
export const updateColumn: RequestHandler = async (req, res, next) => {
  try {
    const { id } = req.params as { id: string };
    const { name, order } = req.body as { name?: string; order?: number };
    const col = await prisma.column.findUnique({ where: { id }, select: { id: true, boardId: true } });
    if (!col) return next({ status: 404, message: 'Column not found' });

    const updated = await prisma.column.update({
      where: { id },
      data: { name: name ?? undefined, order: typeof order === 'number' ? order : undefined },
    });

    res.json({ id: updated.id, name: updated.name, order: updated.order, boardId: updated.boardId, updatedAt: updated.updatedAt });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/columns/:id
export const deleteColumn: RequestHandler = async (req, res, next) => {
  try {
    const { id } = req.params as { id: string };
    const col = await prisma.column.findUnique({ where: { id }, select: { id: true, boardId: true } });
    if (!col) return next({ status: 404, message: 'Column not found' });

    await prisma.column.delete({ where: { id } });

    res.json({ message: 'Column deleted successfully', deletedColumnId: id, boardId: col.boardId });
  } catch (err) {
    next(err);
  }
};
