
import type { FastifyReply, FastifyRequest } from 'fastify';
import { env } from '../config/env.js';

export async function adminAuth(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const user = request.telegramUser;

  if (!user) {
    return reply.code(401).send({
      error: 'Unauthorized',
      message: 'Authentication is required.',
    });
  }

  const isAdmin = env.ADMIN_TELEGRAM_IDS.includes(BigInt(user.id));

  if (!isAdmin) {
    return reply.code(403).send({
      error: 'Forbidden',
      message: 'Administrator access is required.',
    });
  }
}
