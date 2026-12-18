
import { pool } from '../config/database.js';
import { env } from '../config/env.js';
import type { TelegramUser } from '../utils/telegram-auth.js';

export interface AuthenticatedUser {
  id: string;
  telegramId: string;
  firstName: string;
  lastName: string | null;
  username: string | null;
  photoUrl: string | null;
  isAdmin: boolean;
  isBlocked: boolean;
}

export async function syncTelegramUser(
  user: TelegramUser,
): Promise<AuthenticatedUser> {
  const telegramId = BigInt(user.id);
  const isAdmin = env.ADMIN_TELEGRAM_IDS.includes(telegramId);

  const result = await pool.query<{
    id: string;
    telegram_id: string;
    first_name: string;
    last_name: string | null;
    username: string | null;
    photo_url: string | null;
    is_admin: boolean;
    is_blocked: boolean;
  }>(
    `INSERT INTO users (
      telegram_id,
      first_name,
      last_name,
      username,
      photo_url,
      is_admin
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    ON CONFLICT (telegram_id)
    DO UPDATE SET
      first_name = EXCLUDED.first_name,
      last_name = EXCLUDED.last_name,
      username = EXCLUDED.username,
      photo_url = EXCLUDED.photo_url,
      is_admin = EXCLUDED.is_admin,
      updated_at = NOW()
    RETURNING
      id,
      telegram_id,
      first_name,
      last_name,
      username,
      photo_url,
      is_admin,
      is_blocked`,
    [
      telegramId.toString(),
      user.first_name,
      user.last_name ?? null,
      user.username ?? null,
      user.photo_url ?? null,
      isAdmin,
    ],
  );

  const row = result.rows[0];

  return {
    id: row.id,
    telegramId: row.telegram_id,
    firstName: row.first_name,
    lastName: row.last_name,
    username: row.username,
    photoUrl: row.photo_url,
    isAdmin: row.is_admin,
    isBlocked: row.is_blocked,
  };
}
