
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';

import { telegramAuth } from '../middleware/telegram-auth.js';
import { adminAuth } from '../middleware/admin-auth.js';
import { syncTelegramUser } from '../services/user-service.js';

import {
  getPlans,
  createPlan,
  updatePlan,
  duplicatePlan,
  togglePlanStatus,
  deletePlan,
} from '../services/plan-service.js';

const planInputSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(100),
  priceStars: z.number().int().positive(),
  durationDays: z.number().int().positive(),
  perks: z.array(z.string().trim().min(1).max(200)).max(20),
  isRecurring: z.boolean(),
}).strict();

export async function plansRoutes(
  app: FastifyInstance,
): Promise<void> {
  const auth = {
    preHandler: [telegramAuth, adminAuth],
  };

  app.get('/', auth, async () => {
    return getPlans();
  });

  app.post('/', auth, async (request, reply) => {
    const parsed = planInputSchema.safeParse(request.body);

    if (!parsed.success) {
      return reply.code(400).send({
        error: 'Invalid plan data',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const telegramUser = request.telegramUser;

    if (!telegramUser) {
      return reply.code(401).send({
        error: 'Unauthorized',
      });
    }

    const admin = await syncTelegramUser(telegramUser);
    const plan = await createPlan(parsed.data, admin.id);

    return reply.code(201).send(plan);
  });

  app.put<{ Params: { id: string } }>(
    '/:id',
    auth,
    async (request, reply) => {
      if (!z.string().uuid().safeParse(request.params.id).success) {
        return reply.code(400).send({
          error: 'Invalid plan ID',
        });
      }

      const parsed = planInputSchema.safeParse(request.body);

      if (!parsed.success) {
        return reply.code(400).send({
          error: 'Invalid plan data',
          details: parsed.error.flatten().fieldErrors,
        });
      }

      const plan = await updatePlan(request.params.id, parsed.data);

      if (!plan) {
        return reply.code(404).send({
          error: 'Plan not found',
        });
      }

      return plan;
    },
  );

  app.post<{ Params: { id: string } }>(
    '/:id/duplicate',
    auth,
    async (request, reply) => {
      if (!z.string().uuid().safeParse(request.params.id).success) {
        return reply.code(400).send({
          error: 'Invalid plan ID',
        });
      }

      const telegramUser = request.telegramUser;

      if (!telegramUser) {
        return reply.code(401).send({
          error: 'Unauthorized',
        });
      }

      const admin = await syncTelegramUser(telegramUser);
      const plan = await duplicatePlan(request.params.id, admin.id);

      if (!plan) {
        return reply.code(404).send({
          error: 'Plan not found',
        });
      }

      return reply.code(201).send(plan);
    },
  );

  app.post<{ Params: { id: string } }>(
    '/:id/toggle',
    auth,
    async (request, reply) => {
      if (!z.string().uuid().safeParse(request.params.id).success) {
        return reply.code(400).send({
          error: 'Invalid plan ID',
        });
      }

      const plan = await togglePlanStatus(request.params.id);

      if (!plan) {
        return reply.code(404).send({
          error: 'Plan not found',
        });
      }

      return getPlans();
    },
  );

  app.delete<{ Params: { id: string } }>(
    '/:id',
    auth,
    async (request, reply) => {
      if (!z.string().uuid().safeParse(request.params.id).success) {
        return reply.code(400).send({
          error: 'Invalid plan ID',
        });
      }

      const result = await deletePlan(request.params.id);

      if (!result.success) {
        if (result.reason === 'not_found') {
          return reply.code(404).send({
            error: 'Plan not found',
          });
        }

        return reply.code(409).send({
          error: 'Plan is in use',
          message:
            'This plan has subscription or payment history and cannot be permanently deleted.',
        });
      }

      return getPlans();
    },
  );
}
