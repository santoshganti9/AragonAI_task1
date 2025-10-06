import { Express } from 'express';
import healthRouter from './health.js';
import boardsRouter from './boards.js';
import columnsRouter from './columns.js';
import tasksRouter from './tasks.js';

export function registerRoutes(app: Express) {
  app.use('/', healthRouter);
  app.use('/', boardsRouter);
  app.use('/', columnsRouter);
  app.use('/', tasksRouter);
}
