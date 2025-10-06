import { RequestHandler } from 'express';
import { prisma } from '../db/client.js';

const priorityMapIn = {
  low: 'LOW',
  medium: 'MEDIUM',
  high: 'HIGH',
  urgent: 'URGENT',
} as const;

const priorityMapOut = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
} as const;

type PriorityInKey = keyof typeof priorityMapIn;

function normalizeStatus(s?: string | null) {
  return s ? s.trim().toLowerCase() : undefined;
}

// GET /api/boards/:id/tasks
export const listTasks: RequestHandler = async (req, res, next) => {
  try {
    const { id: boardId } = req.params as { id: string };
    const status = normalizeStatus((req.query?.status as string | undefined) ?? undefined);

    const where: any = { boardId };
    if (status) where.column = { name: { equals: status, mode: 'insensitive' } };

    const tasks = await prisma.task.findMany({
      where,
      orderBy: [{ column: { order: 'asc' } }, { order: 'asc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        title: true,
        description: true,
        priority: true,
        createdAt: true,
        updatedAt: true,
        boardId: true,
        columnId: true,
        column: { select: { name: true } },
      },
    });

    res.json({
      boardId,
      tasks: (tasks as Array<{
        id: string;
        title: string;
        description: string | null;
        priority: keyof typeof priorityMapOut;
        createdAt: Date;
        updatedAt: Date;
        column?: { name: string } | null;
      }>).map((t) => ({
        id: t.id,
        title: t.title,
        content: t.description ?? null,
        status: t.column?.name ?? null,
        priority: priorityMapOut[t.priority as keyof typeof priorityMapOut],
        createdAt: t.createdAt,
        updatedAt: t.updatedAt,
      })),
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/tasks
export const createTask: RequestHandler = async (req, res, next) => {
  try {
    const { boardId, columnId, status, title, content, priority } = req.body as {
      boardId: string;
      columnId?: string;
      status?: string;
      title: string;
      content?: string;
      priority?: PriorityInKey;
    };

    const board = await prisma.board.findUnique({ where: { id: boardId }, select: { id: true } });
    if (!board) return next({ status: 404, message: 'Board not found' });

    let resolvedColumnId = columnId;
    if (!resolvedColumnId) {
      const statusNorm = normalizeStatus(status);
      if (!statusNorm) throw Object.assign(new Error('Either columnId or status is required'), { status: 400 });
      const col = await prisma.column.findFirst({ where: { boardId, name: { equals: statusNorm, mode: 'insensitive' } }, select: { id: true } });
      if (!col) throw Object.assign(new Error('Column for given status not found'), { status: 400 });
      resolvedColumnId = col.id;
    }

    const order = await prisma.task.count({ where: { columnId: resolvedColumnId } });

    const task = await prisma.task.create({
      data: {
        boardId,
        columnId: resolvedColumnId,
        title,
        description: content ?? null,
        priority: priority ? (priorityMapIn[priority] as any) : 'MEDIUM',
        order,
      },
      select: { id: true, boardId: true, columnId: true, title: true, description: true, priority: true, createdAt: true, updatedAt: true, column: { select: { name: true } } },
    });

    res.status(201).json({
      id: task.id,
      boardId: task.boardId,
      columnId: task.columnId,
      title: task.title,
      content: task.description ?? null,
      status: task.column?.name ?? null,
      priority: priorityMapOut[task.priority as keyof typeof priorityMapOut],
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/tasks/:id
export const updateTask: RequestHandler = async (req, res, next) => {
  try {
    const { id } = req.params as { id: string };
    const { title, content, priority, columnId, status, order } = req.body as {
      title?: string;
      content?: string;
      priority?: PriorityInKey;
      columnId?: string;
      status?: string;
      order?: number;
    };

    const existing = await prisma.task.findUnique({ where: { id }, select: { boardId: true, columnId: true } });
    if (!existing) return next({ status: 404, message: 'Task not found' });

    let resolvedColumnId = columnId ?? existing.columnId;
    if (status) {
      const c = await prisma.column.findFirst({ where: { boardId: existing.boardId, name: { equals: normalizeStatus(status)!, mode: 'insensitive' } }, select: { id: true } });
      if (!c) return next({ status: 400, message: 'Target status/column not found' });
      resolvedColumnId = c.id;
    }

    const updated = await prisma.task.update({
      where: { id },
      data: {
        title: title ?? undefined,
        description: content ?? undefined,
        priority: priority ? (priorityMapIn[priority] as any) : undefined,
        columnId: resolvedColumnId,
        order: typeof order === 'number' ? order : undefined,
      },
      select: { id: true, boardId: true, columnId: true, title: true, description: true, priority: true, updatedAt: true, column: { select: { name: true } } },
    });

    res.json({
      id: updated.id,
      boardId: updated.boardId,
      columnId: updated.columnId,
      title: updated.title,
      content: updated.description ?? null,
      status: updated.column?.name ?? null,
      priority: priorityMapOut[updated.priority as keyof typeof priorityMapOut],
      updatedAt: updated.updatedAt,
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/tasks/:id
export const deleteTask: RequestHandler = async (req, res, next) => {
  try {
    const { id } = req.params as { id: string };

    const existing = await prisma.task.findUnique({ where: { id }, select: { id: true, boardId: true } });
    if (!existing) return next({ status: 404, message: 'Task not found' });

    await prisma.task.delete({ where: { id } });
    res.json({ message: 'Task deleted successfully', deletedTaskId: id });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/tasks/:id/move
export const moveTask: RequestHandler = async (req, res, next) => {
  try {
    const { id } = req.params as { id: string };
    const { fromColumnId, toColumnId, newOrder } = req.body as { fromColumnId: string; toColumnId: string; newOrder: number };

    const existing = await prisma.task.findUnique({ where: { id }, select: { id: true, boardId: true, columnId: true } });
    if (!existing) return next({ status: 404, message: 'Task not found' });

    // basic guard
    if (existing.columnId !== fromColumnId) return next({ status: 400, message: 'fromColumnId mismatch' });

    await prisma.task.update({ where: { id }, data: { columnId: toColumnId, order: newOrder } });

    res.json({ id, fromColumnId, toColumnId, newOrder, message: 'Task moved successfully' });
  } catch (err) {
    next(err);
  }
};
