import { RequestHandler } from 'express';
import { prisma } from '../db/client.js';

// GET /api/boards
export const listBoards: RequestHandler = async (_req, res, next) => {
  try {
    const boards = await prisma.board.findMany({
      include: {
        columns: {
          orderBy: { order: 'asc' },
          select: { id: true, name: true, order: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    res.json({
      boards: (boards as Array<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
        columns: Array<{ id: string; name: string; order: number }>;
      }>).map((b) => ({
        id: b.id,
        name: b.name,
        createdAt: b.createdAt,
        updatedAt: b.updatedAt,
        columns: b.columns.map((c) => ({ id: c.id, name: c.name })),
      })),
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/boards
export const createBoard: RequestHandler = async (req, res, next) => {
  try {
    const { name, columns } = req.body as { name: string; columns?: string[] };

    const board = await prisma.board.create({
      data: {
        name,
        columns: columns && columns.length > 0 ? {
          create: columns.map((name, idx) => ({ name, order: idx }))
        } : undefined,
      },
      include: {
        columns: { orderBy: { order: 'asc' }, select: { id: true, name: true, order: true } },
      },
    });

    res.status(201).json({
      id: board.id,
      name: board.name,
      createdAt: board.createdAt,
      updatedAt: board.updatedAt,
      columns: board.columns.map((c: { id: string; name: string }) => ({ id: c.id, name: c.name })),
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/boards/:id
export const updateBoard: RequestHandler = async (req, res, next) => {
  try {
    const { id } = req.params as { id: string };
    const { name, columns } = req.body as { name?: string; columns?: string[] };

    // Apply updates
    if (columns) {
      // Replace columns to match provided structure (simple approach)
      await prisma.$transaction([
        prisma.column.deleteMany({ where: { boardId: id } }),
        prisma.column.createMany({
          data: columns.map((name, idx) => ({ name, order: idx, boardId: id })),
        }),
      ]);
    }

    const updated = await prisma.board.update({
      where: { id },
      data: { name: name ?? undefined },
      include: { columns: { orderBy: { order: 'asc' }, select: { id: true, name: true, order: true } } },
    });

    res.json({
      id: updated.id,
      name: updated.name,
      updatedAt: updated.updatedAt,
      columns: updated.columns.map((c: { id: string; name: string }) => ({ id: c.id, name: c.name })),
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/boards/:id
export const deleteBoard: RequestHandler = async (req, res, next) => {
  try {
    const { id } = req.params as { id: string };
    const existing = await prisma.board.findUnique({ where: { id }, select: { id: true } });
    if (!existing) return next({ status: 404, message: 'Board not found' });
    await prisma.board.delete({ where: { id } });

    res.json({ message: 'Board deleted successfully', deletedBoardId: id });
  } catch (err) {
    next(err);
  }
};
