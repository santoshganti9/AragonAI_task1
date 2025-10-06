import type { ErrorRequestHandler } from 'express';

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const status = (err.status as number) || 500;
  const message = err.message || 'Internal Server Error';
  const details = (err as any).details;

  res.status(status).json({
    error: {
      message,
      ...(details ? { details } : {}),
    },
  });
};
