
import { buildApp } from './app.js';
import { env } from './config/env.js';
import { pool, checkDatabaseConnection } from './config/database.js';

async function start() {
  const app = await buildApp();

  try {
    await checkDatabaseConnection();

    await app.listen({
      port: env.PORT,
      host: '0.0.0.0',
    });

    app.log.info(`GroupPass API listening on port ${env.PORT}`);
  } catch (error) {
    app.log.error(error, 'Failed to start GroupPass API');

    await app.close().catch(() => undefined);
    await pool.end().catch(() => undefined);

    process.exitCode = 1;
  }

  const shutdown = async (signal: string) => {
    app.log.info(`${signal} received. Shutting down GroupPass API...`);

    try {
      await app.close();
      await pool.end();
      process.exitCode = 0;
    } catch (error) {
      app.log.error(error, 'Shutdown error');
      process.exitCode = 1;
    }
  };

  process.once('SIGINT', () => void shutdown('SIGINT'));
  process.once('SIGTERM', () => void shutdown('SIGTERM'));
}

void start();
