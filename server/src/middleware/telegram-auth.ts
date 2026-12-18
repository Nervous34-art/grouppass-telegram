
import type { FastifyReply, FastifyRequest } from 'fastify';
import {
  verifyTelegramInitData,
  type TelegramUser,
} from '../utils/telegram-auth.js';

declare module 'fastify' {
  interface FastifyRequest {
    telegramUser: TelegramUser | null;
  }
}

export async function telegramAuth(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  request.telegramUser = null;

  const authorization = request.headers.authorization;

  if (!authorization?.startsWith('tma ')) {
    return reply.code(401).send({
      error: 'Unauthorized',
      message: 'Telegram authentication is required.',
    });
  }

  const initData = authorization.slice(4).trim();

  const verified = verifyTelegramInitData(initData);

  if (!verified) {
    return reply.code(401).send({
      error: 'Unauthorized',
      message: 'Invalid or expired Telegram authentication.',
    });
  }

  request.telegramUser = verified.user;
}
