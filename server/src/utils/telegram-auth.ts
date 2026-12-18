
import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from '../config/env.js';

export interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
}

export interface VerifiedTelegramData {
  user: TelegramUser;
  authDate: number;
}

const MAX_AUTH_AGE_SECONDS = 60 * 60;
const MAX_FUTURE_SKEW_SECONDS = 30;

export function verifyTelegramInitData(
  initData: string,
): VerifiedTelegramData | null {
  try {
    if (!initData || initData.length > 10_000) {
      return null;
    }

    const params = new URLSearchParams(initData);
    const entries = [...params.entries()];

    // Reject duplicate keys to prevent ambiguous authentication data.
    if (new Set(entries.map(([key]) => key)).size !== entries.length) {
      return null;
    }

    const receivedHash = params.get('hash');
    const authDateValue = params.get('auth_date');
    const userValue = params.get('user');

    if (!receivedHash || !/^[a-f0-9]{64}$/i.test(receivedHash)) {
      return null;
    }

    if (!authDateValue || !userValue) {
      return null;
    }

    const dataCheckString = entries
      .filter(([key]) => key !== 'hash')
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join('\n');

    const secretKey = createHmac('sha256', 'WebAppData')
      .update(env.BOT_TOKEN)
      .digest();

    const calculatedHash = createHmac('sha256', secretKey)
      .update(dataCheckString)
      .digest();

    const suppliedHash = Buffer.from(receivedHash, 'hex');

    if (
      suppliedHash.length !== calculatedHash.length ||
      !timingSafeEqual(suppliedHash, calculatedHash)
    ) {
      return null;
    }

    const authDate = Number(authDateValue);

    if (!Number.isSafeInteger(authDate)) {
      return null;
    }

    const now = Math.floor(Date.now() / 1000);

    if (
      authDate > now + MAX_FUTURE_SKEW_SECONDS ||
      now - authDate > MAX_AUTH_AGE_SECONDS
    ) {
      return null;
    }

    const user = JSON.parse(userValue) as TelegramUser;

    if (
      !Number.isSafeInteger(user.id) ||
      user.id <= 0 ||
      typeof user.first_name !== 'string' ||
      !user.first_name
    ) {
      return null;
    }

    return { user, authDate };
  } catch {
    return null;
  }
}
