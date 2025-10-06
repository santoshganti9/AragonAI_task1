import { RequestHandler } from 'express';
import { AnyZodObject, ZodError } from 'zod';

export const validate = (schema: {
  body?: AnyZodObject;
  params?: AnyZodObject;
  query?: AnyZodObject;
}): RequestHandler => {
  return (req, _res, next) => {
    try {
      if (schema.body) schema.body.parse(req.body);
      if (schema.params) schema.params.parse(req.params);
      if (schema.query) schema.query.parse(req.query);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        return next({ status: 400, message: 'Validation failed', details: err.flatten() });
      }
      next(err);
    }
  };
};
