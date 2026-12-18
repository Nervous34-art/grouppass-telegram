
import { API_BASE_URL, USE_MOCK } from '../config';
import { createSeedDatabase } from '../mocks/data';
import { getTelegramInitData } from '../lib/telegram';
import type {
  ActivityEvent,
  BotSettings,
  DemoDatabase,
  Group,
  Invoice,
  Member,
  Plan,
  PlanInput,
  Stats,
  Subscription,
} from '../types';
import {
  applyConnectDemoGroup,
  applyDeletePlan,
  applyDisconnectGroup,
  applyDuplicatePlan,
  applyExtendMember,
  applyMemberPaymentSuccess,
  applyRemoveAllExpiredMembers,
  applyRemoveMember,
  applySavePlan,
  applySaveSettings,
  applyTogglePlanStatus,
  computeStats,
} from './mockMutations';

const STORAGE_KEY = 'grouppass_demo_v1';

function delay(): Promise<void> {
  const ms = 300 + Math.floor(Math.random() * 250);
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function loadDatabase(): DemoDatabase {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (raw) {
      const parsed = JSON.parse(raw) as DemoDatabase;

      if (
        parsed &&
        Array.isArray(parsed.plans) &&
        Array.isArray(parsed.members)
      ) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read errors and fall back to fresh seed data
  }

  const seed = createSeedDatabase();
  saveDatabase(seed);
  return seed;
}

function saveDatabase(db: DemoDatabase): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetDemoData(): DemoDatabase {
  const seed = createSeedDatabase();

  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }

  saveDatabase(seed);
  return seed;
}

/**
 * Central authenticated API client.
 * Telegram's original signed initData is sent to the backend.
 */
async function realApiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const initData = getTelegramInitData();

  if (!initData) {
    throw new Error(
      'Telegram authentication is unavailable. Open GroupPass inside Telegram.'
    );
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `tma ${initData}`,
      ...(options.headers ?? {}),
    },
  });

  if (!response.ok) {
    const message = await response.text();

    throw new Error(
      `Request failed (${response.status}): ${message || response.statusText}`
    );
  }

  return (await response.json()) as T;
}

export async function getDashboardData(): Promise<{
  group: Group | null;
  stats: Stats;
  recentActivities: ActivityEvent[];
  plans: Plan[];
}> {
  if (!USE_MOCK) {
    return realApiRequest('/admin/dashboard');
  }

  await delay();
  const db = loadDatabase();

  return {
    group: db.group,
    stats: computeStats(db),
    recentActivities: db.activities,
    plans: db.plans,
  };
}

export async function connectGroup(): Promise<Group | null> {
  if (!USE_MOCK) {
    return realApiRequest('/admin/group/connect', {
      method: 'POST',
    });
  }

  await delay();
  const db = loadDatabase();
  const next = applyConnectDemoGroup(db);
  saveDatabase(next);

  return next.group;
}

export async function disconnectGroup(): Promise<void> {
  if (!USE_MOCK) {
    await realApiRequest('/admin/group/disconnect', {
      method: 'POST',
    });
    return;
  }

  await delay();
  const db = loadDatabase();
  const next = applyDisconnectGroup(db);
  saveDatabase(next);
}

export async function getPlans(): Promise<Plan[]> {
  if (!USE_MOCK) {
    return realApiRequest('/plans');
  }

  await delay();
  const db = loadDatabase();

  return db.plans;
}

export async function savePlan(input: PlanInput): Promise<Plan> {
  if (!USE_MOCK) {
    return realApiRequest(
      input.id ? `/plans/${input.id}` : '/plans',
      {
        method: input.id ? 'PUT' : 'POST',
        body: JSON.stringify(input),
      }
    );
  }

  await delay();
  const db = loadDatabase();
  const { db: next, plan } = applySavePlan(db, input);
  saveDatabase(next);

  return plan;
}

export async function duplicatePlan(planId: string): Promise<Plan | null> {
  if (!USE_MOCK) {
    return realApiRequest(`/plans/${planId}/duplicate`, {
      method: 'POST',
    });
  }

  await delay();
  const db = loadDatabase();
  const { db: next, plan } = applyDuplicatePlan(db, planId);
  saveDatabase(next);

  return plan;
}

export async function togglePlanStatus(planId: string): Promise<Plan[]> {
  if (!USE_MOCK) {
    return realApiRequest(`/plans/${planId}/toggle`, {
      method: 'POST',
    });
  }

  await delay();
  const db = loadDatabase();
  const next = applyTogglePlanStatus(db, planId);
  saveDatabase(next);

  return next.plans;
}

export async function deletePlan(planId: string): Promise<Plan[]> {
  if (!USE_MOCK) {
    return realApiRequest(`/plans/${planId}`, {
      method: 'DELETE',
    });
  }

  await delay();
  const db = loadDatabase();
  const next = applyDeletePlan(db, planId);
  saveDatabase(next);

  return next.plans;
}

export async function getMembers(): Promise<Member[]> {
  if (!USE_MOCK) {
    return realApiRequest('/admin/members');
  }

  await delay();
  const db = loadDatabase();

  return db.members;
}

export async function extendMember(
  memberId: string,
  days: number
): Promise<Member[]> {
  if (!USE_MOCK) {
    return realApiRequest(`/admin/members/${memberId}/extend`, {
      method: 'POST',
      body: JSON.stringify({ days }),
    });
  }

  await delay();
  const db = loadDatabase();
  const next = applyExtendMember(db, memberId, days);
  saveDatabase(next);

  return next.members;
}

export async function removeMember(memberId: string): Promise<Member[]> {
  if (!USE_MOCK) {
    return realApiRequest(`/admin/members/${memberId}`, {
      method: 'DELETE',
    });
  }

  await delay();
  const db = loadDatabase();
  const next = applyRemoveMember(db, memberId);
  saveDatabase(next);

  return next.members;
}

export async function removeAllExpiredMembers(): Promise<{
  members: Member[];
  removedCount: number;
}> {
  if (!USE_MOCK) {
    return realApiRequest('/admin/members/remove-expired', {
      method: 'POST',
    });
  }

  await delay();
  const db = loadDatabase();
  const { db: next, removedCount } = applyRemoveAllExpiredMembers(db);
  saveDatabase(next);

  return {
    members: next.members,
    removedCount,
  };
}

export async function sendMemberReminder(memberId: string): Promise<void> {
  if (!USE_MOCK) {
    await realApiRequest(`/admin/members/${memberId}/remind`, {
      method: 'POST',
    });
    return;
  }

  await delay();
}

export async function getSettings(): Promise<{
  group: Group | null;
  settings: BotSettings;
}> {
  if (!USE_MOCK) {
    return realApiRequest('/admin/settings');
  }

  await delay();
  const db = loadDatabase();

  return {
    group: db.group,
    settings: db.settings,
  };
}

export async function saveSettings(
  settings: BotSettings
): Promise<BotSettings> {
  if (!USE_MOCK) {
    return realApiRequest('/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  }

  await delay();
  const db = loadDatabase();
  const next = applySaveSettings(db, settings);
  saveDatabase(next);

  return next.settings;
}

export async function getMemberPassData(): Promise<{
  subscription: Subscription | null;
  group: Group | null;
}> {
  if (!USE_MOCK) {
    return realApiRequest('/member/pass');
  }

  await delay();
  const db = loadDatabase();

  return {
    subscription: db.memberSubscription,
    group: db.group,
  };
}

export async function toggleMemberAutoRenew(): Promise<Subscription | null> {
  if (!USE_MOCK) {
    return realApiRequest('/member/pass/auto-renew', {
      method: 'POST',
    });
  }

  await delay();
  const db = loadDatabase();

  if (!db.memberSubscription) {
    return null;
  }

  const updated: Subscription = {
    ...db.memberSubscription,
    autoRenew: !db.memberSubscription.autoRenew,
  };

  saveDatabase({
    ...db,
    memberSubscription: updated,
  });

  return updated;
}

export async function createInvoice(planId: string): Promise<Invoice> {
  if (!USE_MOCK) {
    return realApiRequest('/member/invoices', {
      method: 'POST',
      body: JSON.stringify({ planId }),
    });
  }

  await delay();
  const db = loadDatabase();
  const plan = db.plans.find((p) => p.id === planId);

  if (!plan) {
    throw new Error('Plan no longer exists.');
  }

  return {
    id: `inv-${Date.now()}`,
    planId: plan.id,
    planName: plan.name,
    amountStars: plan.priceStars,
    durationDays: plan.durationDays,
    invoiceLink: `https://t.me/$mockInvoice_${plan.id}`,
  };
}

export async function completeMemberPayment(
  planId: string
): Promise<{ subscription: Subscription | null; expiresAt: string }> {
  if (!USE_MOCK) {
    return realApiRequest('/member/payments/confirm', {
      method: 'POST',
      body: JSON.stringify({ planId }),
    });
  }

  await delay();
  const db = loadDatabase();
  const { db: next, expiresAt } = applyMemberPaymentSuccess(db, planId);
  saveDatabase(next);

  return {
    subscription: next.memberSubscription,
    expiresAt,
  };
}
