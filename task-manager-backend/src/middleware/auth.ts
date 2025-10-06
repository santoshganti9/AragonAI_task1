import { RequestHandler } from 'express';

// Temporary auth placeholder: reads user id from header `x-user-id` or defaults to a demo id.
// Replace with real JWT auth later.
export const auth: RequestHandler = (req, _res, next) => {
  const headerUserId = req.header('x-user-id');
  // In real apps, never default. Here we use a fixed id only for local testing.
  (req as any).userId = headerUserId || 'demo-user';
  next();
};
