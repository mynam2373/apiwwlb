// Load .env file FIRST - before any other imports that might need env vars
import { config } from 'dotenv';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
config({ path: join(dirname(fileURLToPath(import.meta.url)), '.env') });

import express from 'express';
import { pathToFileURL } from 'node:url';
import { closeDatabase } from './database.js';
import { ApiError } from './errors.js';
import apiRouter from './apiroute.js';

const projectDirectory = dirname(fileURLToPath(import.meta.url));

export function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.use('/api', apiRouter);
  app.use(express.static(join(projectDirectory, 'dist')));
  app.use((req, res) => {
    res.status(404).json({ error: 'Route not found.' });
  });
  app.use((error, req, res, next) => {
    if (res.headersSent) {
      next(error);
      return;
    }

    const status = error instanceof ApiError
      ? error.status
      : Number.isInteger(error.status) && error.status >= 400 && error.status < 500
        ? error.status
        : 500;

    if (status === 500) {
      console.error(error);
    }

    const message = error instanceof ApiError
      ? error.message
      : status === 413
        ? 'Request body is too large.'
        : status === 400
          ? 'Invalid request body.'
          : 'Internal server error.';

    res.status(status).json({ error: message });
  });

  return app;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const port = Number(process.env.PORT ?? 3000);
  const server = createApp().listen(port, '127.0.0.1', () => {
    console.log(`apiwwlb listening at http://127.0.0.1:${port}`);
  });

  const shutdown = () => {
    server.close((error) => {
      if (error) {
        console.error(error);
        process.exitCode = 1;
      }
      closeDatabase();
    });
  };

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
}
