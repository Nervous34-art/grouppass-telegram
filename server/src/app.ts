
import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';

import { env } from './config/env.js';
import { telegramAuth } from './middleware/telegram-auth.js';
import { syncTelegramUser } from './services/user-service.js';
import { adminRoutes } from './routes/admin.js';
import { plansRoutes } from './routes/plans.js';

export async function buildApp() {
  const app = Fastify({
    logger: true,
    trustProxy: false,
    bodyLimit: 1024 * 1024,
  });

  await app.register(helmet);

  await app.register(cors, {
    origin: [env.FRONTEND_ORIGIN],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  await app.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  });

  app.get('/health', async () => ({
    status: 'ok',
    service: 'GroupPass API',
  }));

  app.get(
    '/v1/auth/me',
    { preHandler: telegramAuth },
    async (request, reply) => {
      const telegramUser = request.telegramUser;

      if (!telegramUser) {
        return reply.code(401).send({
          error: 'Unauthorized',
        });
      }

      const user = await syncTelegramUser(telegramUser);

      if (user.isBlocked) {
        return reply.code(403).send({
          error: 'Forbidden',
          message: 'Your GroupPass account has been blocked.',
        });
      }

      return {
        user: {
          id: user.id,
          telegramId: user.telegramId,
          firstName: user.firstName,
          lastName: user.lastName,
          username: user.username,
          photoUrl: user.photoUrl,
          isAdmin: user.isAdmin,
        },
      };
    },
  );

  await app.register(adminRoutes, { prefix: '/v1/admin' });
  await app.register(plansRoutes, { prefix: '/v1/plans' });

  return app;
}
