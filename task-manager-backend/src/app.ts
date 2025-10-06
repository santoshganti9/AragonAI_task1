import express from 'express';
import pinoHttp from 'pino-http';
import swaggerUi from 'swagger-ui-express';
import openapi from './docs/openapi.json' with { type: 'json' };
import { registerRoutes } from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.use(express.json());
  // Under NodeNext + ESM, the default export of some CJS-typed modules may appear under `.default`
  app.use((pinoHttp as unknown as { default: (...args: any[]) => any }).default());

  // CORS (allow local frontend)
  app.use((req, res, next) => {
    const origin = process.env.FRONTEND_ORIGIN || 'http://localhost:3000';
    res.header('Access-Control-Allow-Origin', origin);
    res.header('Vary', 'Origin');
    res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.header('Access-Control-Allow-Credentials', 'true');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });

  // Swagger docs
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi));

  // Routes
  registerRoutes(app);

  // Error handler
  app.use(errorHandler);

  return app;
}
