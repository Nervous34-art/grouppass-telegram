
import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),

  PORT: z.coerce.number().int().positive().default(4000),

  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),

  BOT_TOKEN: z.string().min(1, 'BOT_TOKEN is required'),

  ADMIN_TELEGRAM_IDS: z.string().min(1, 'At least one admin ID is required'),

  FRONTEND_ORIGIN: z.string().url(),

  WEBHOOK_SECRET: z.string().min(32, 'Webhook secret must be at least 32 characters'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:');
  console.error(parsed.error.flatten().fieldErrors);
  throw new Error('Backend environment configuration failed.');
}

export const env = {
  ...parsed.data,
  ADMIN_TELEGRAM_IDS: parsed.data.ADMIN_TELEGRAM_IDS
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean)
    .map((id) => {
      if (!/^\d+$/.test(id)) {
        throw new Error('ADMIN_TELEGRAM_IDS must contain numeric Telegram IDs.');
      }
      return BigInt(id);
    }),
};
