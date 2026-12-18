
import type { FastifyReply, FastifyRequest } from 'fastify';
import { env } from '../config/env.js';
import { syncTelegramUser } from '../services/user-service.js';

export async function adminAuth(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const telegramUser = request.telegramUser;

  if (!telegramUser) {
    return reply.code(401).send({
      error: 'Unauthorized',
      message: 'Authentication is required.',
    });
  }

  const isAdmin = env.ADMIN_TELEGRAM_IDS.includes(BigInt(telegramUser.id));

  if (!isAdmin) {
    return reply.code(403).send({
      error: 'Forbidden',
      message: 'Administrator access is required.',
    });
  }

  const user = await syncTelegramUser(telegramUser);

  if (user.isBlocked) {
    return reply.code(403).send({
      error: 'Forbidden',
      message: 'Your GroupPass account has been blocked.',
    });
  }
}
