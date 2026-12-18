
import type { FastifyInstance } from 'fastify';

import { telegramAuth } from '../middleware/telegram-auth.js';
import { adminAuth } from '../middleware/admin-auth.js';
import { getDashboardStats } from '../services/dashboard-service.js';

export async function adminRoutes(app: FastifyInstance): Promise<void> {
  app.get(
    '/dashboard',
    {
      preHandler: [telegramAuth, adminAuth],
    },
    async () => {
      const stats = await getDashboardStats();

      return {
        success: true,
        data: stats,
      };
    },
  );
}
