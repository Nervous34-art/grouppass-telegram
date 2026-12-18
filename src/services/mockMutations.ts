import { computeMemberStatus } from '../lib/format';
import { createSeedDatabase } from '../mocks/data';
import type {
  BotSettings,
  DemoDatabase,
  Plan,
  PlanInput,
  Stats,
} from '../types';

export function computeStats(db: DemoDatabase, now: Date = new Date()): Stats {
  let activeMembers = 0;
  let expiringSoonMembers = 0;
  let expiredMembers = 0;

  for (const member of db.members) {
    const status = computeMemberStatus(member.expiresAt, now);
    if (status === 'active') activeMembers++;
    else if (status === 'expiring_soon') expiringSoonMembers++;
    else expiredMembers++;
  }

  return {
    activeMembers,
    expiringSoonMembers,
    expiredMembers,
    totalStarsEarned: db.totalStarsEarned,
    monthlyRevenue: db.monthlyRevenue,
  };
}

export function applySavePlan(
  db: DemoDatabase,
  input: PlanInput,
  now: Date = new Date()
): { db: DemoDatabase; plan: Plan } {
  const cleanPerks = input.perks.map((p) => p.trim()).filter(Boolean).slice(0, 8);
  const trimmedName = input.name.trim();

  if (input.id) {
    const existing = db.plans.find((p) => p.id === input.id);
    if (existing) {
      const updatedPlan: Plan = {
        ...existing,
        name: trimmedName,
        priceStars: input.priceStars,
        durationDays: input.durationDays,
        perks: cleanPerks,
        isRecurring: input.isRecurring,
      };
      const plans = db.plans.map((p) => (p.id === input.id ? updatedPlan : p));
      const members = db.members.map((m) =>
        m.planId === input.id ? { ...m, planName: updatedPlan.name } : m
      );
      const memberSubscription =
        db.memberSubscription && db.memberSubscription.planId === input.id
          ? {
              ...db.memberSubscription,
              planName: updatedPlan.name,
              priceStars: updatedPlan.priceStars,
              durationDays: updatedPlan.durationDays,
              perks: updatedPlan.perks,
              isRecurring: updatedPlan.isRecurring,
            }
          : db.memberSubscription;

      return {
        db: { ...db, plans, members, memberSubscription },
        plan: updatedPlan,
      };
    }
  }

  const newPlan: Plan = {
    id: `plan-${now.getTime()}`,
    name: trimmedName,
    priceStars: input.priceStars,
    durationDays: input.durationDays,
    perks: cleanPerks,
    isRecurring: input.isRecurring,
    status: 'active',
    subscriberCount: 0,
    createdAt: now.toISOString(),
  };

  return {
    db: {
      ...db,
      plans: [newPlan, ...db.plans],
      activities: [
        {
          id: `act-${now.getTime()}`,
          type: 'plan_created',
          text: `Created plan "${newPlan.name}" (${newPlan.priceStars} ⭐)`,
          createdAt: now.toISOString(),
        },
        ...db.activities,
      ],
    },
    plan: newPlan,
  };
}

export function applyDuplicatePlan(
  db: DemoDatabase,
  planId: string,
  now: Date = new Date()
): { db: DemoDatabase; plan: Plan | null } {
  const source = db.plans.find((p) => p.id === planId);
  if (!source) return { db, plan: null };

  const copy: Plan = {
    ...source,
    id: `plan-${now.getTime()}`,
    name: `${source.name} (Copy)`,
    subscriberCount: 0,
    status: 'paused',
    createdAt: now.toISOString(),
  };

  return {
    db: {
      ...db,
      plans: [...db.plans, copy],
    },
    plan: copy,
  };
}

export function applyTogglePlanStatus(db: DemoDatabase, planId: string): DemoDatabase {
  return {
    ...db,
    plans: db.plans.map((p) =>
      p.id === planId ? { ...p, status: p.status === 'active' ? 'paused' : 'active' } : p
    ),
  };
}

export function applyDeletePlan(db: DemoDatabase, planId: string): DemoDatabase {
  return {
    ...db,
    plans: db.plans.filter((p) => p.id !== planId),
  };
}

export function applyExtendMember(
  db: DemoDatabase,
  memberId: string,
  days: number,
  now: Date = new Date()
): DemoDatabase {
  const target = db.members.find((m) => m.id === memberId);
  if (!target) return db;

  const currentExpiry = new Date(target.expiresAt).getTime();
  const baseTime = Math.max(currentExpiry, now.getTime());
  const nextExpiresAt = new Date(baseTime + days * 24 * 3600 * 1000).toISOString();

  return {
    ...db,
    members: db.members.map((m) =>
      m.id === memberId ? { ...m, expiresAt: nextExpiresAt } : m
    ),
    activities: [
      {
        id: `act-${now.getTime()}`,
        type: 'extended',
        text: `Extended ${target.firstName} ${target.lastName ?? ''} by ${days} days`.trim(),
        createdAt: now.toISOString(),
      },
      ...db.activities,
    ],
  };
}

export function applyRemoveMember(
  db: DemoDatabase,
  memberId: string,
  now: Date = new Date()
): DemoDatabase {
  const target = db.members.find((m) => m.id === memberId);
  if (!target) return db;

  return {
    ...db,
    members: db.members.filter((m) => m.id !== memberId),
    plans: db.plans.map((p) =>
      p.id === target.planId
        ? { ...p, subscriberCount: Math.max(0, p.subscriberCount - 1) }
        : p
    ),
    activities: [
      {
        id: `act-${now.getTime()}`,
        type: 'removed',
        text: `Removed ${target.firstName} ${target.lastName ?? ''} from group`.trim(),
        createdAt: now.toISOString(),
      },
      ...db.activities,
    ],
  };
}

export function applyRemoveAllExpiredMembers(
  db: DemoDatabase,
  now: Date = new Date()
): { db: DemoDatabase; removedCount: number } {
  const expiredIds = new Set(
    db.members
      .filter((m) => computeMemberStatus(m.expiresAt, now) === 'expired')
      .map((m) => m.id)
  );
  if (expiredIds.size === 0) {
    return { db, removedCount: 0 };
  }

  const remaining = db.members.filter((m) => !expiredIds.has(m.id));
  const countsByPlan = new Map<string, number>();
  for (const m of remaining) {
    countsByPlan.set(m.planId, (countsByPlan.get(m.planId) ?? 0) + 1);
  }

  return {
    db: {
      ...db,
      members: remaining,
      plans: db.plans.map((p) => ({
        ...p,
        subscriberCount: countsByPlan.get(p.id) ?? 0,
      })),
      activities: [
        {
          id: `act-${now.getTime()}`,
          type: 'removed',
          text: `Removed ${expiredIds.size} expired member${expiredIds.size === 1 ? '' : 's'}`,
          createdAt: now.toISOString(),
        },
        ...db.activities,
      ],
    },
    removedCount: expiredIds.size,
  };
}

export function applySaveSettings(db: DemoDatabase, settings: BotSettings): DemoDatabase {
  return {
    ...db,
    settings: { ...settings },
  };
}

export function applyDisconnectGroup(db: DemoDatabase): DemoDatabase {
  return {
    ...db,
    group: null,
  };
}

export function applyConnectDemoGroup(db: DemoDatabase, now: Date = new Date()): DemoDatabase {
  const seed = createSeedDatabase(now);
  return {
    ...db,
    group: seed.group,
  };
}

export function applyMemberPaymentSuccess(
  db: DemoDatabase,
  planId: string,
  now: Date = new Date()
): { db: DemoDatabase; expiresAt: string; plan: Plan | null } {
  const plan = db.plans.find((p) => p.id === planId) ?? null;
  if (!plan) {
    return { db, expiresAt: now.toISOString(), plan: null };
  }

  const currentExpiry = db.memberSubscription
    ? new Date(db.memberSubscription.expiresAt).getTime()
    : 0;
  const isSamePlanAndActive =
    db.memberSubscription?.planId === plan.id && currentExpiry > now.getTime();
  const baseTime = isSamePlanAndActive ? currentExpiry : now.getTime();
  const expiresAt = new Date(
    baseTime + plan.durationDays * 24 * 3600 * 1000
  ).toISOString();

  const updatedMonthly = db.monthlyRevenue.map((entry, idx) =>
    idx === db.monthlyRevenue.length - 1
      ? { ...entry, stars: entry.stars + plan.priceStars }
      : entry
  );

  return {
    db: {
      ...db,
      totalStarsEarned: db.totalStarsEarned + plan.priceStars,
      monthlyRevenue: updatedMonthly,
      plans: db.plans.map((p) =>
        p.id === plan.id && !isSamePlanAndActive
          ? { ...p, subscriberCount: p.subscriberCount + 1 }
          : p
      ),
      activities: [
        {
          id: `act-${now.getTime()}`,
          type: isSamePlanAndActive ? 'renewed' : 'joined',
          text: `Alex Morgan ${isSamePlanAndActive ? 'renewed' : 'subscribed to'} ${plan.name}`,
          stars: plan.priceStars,
          createdAt: now.toISOString(),
        },
        ...db.activities,
      ],
      memberSubscription: {
        id: db.memberSubscription?.id ?? `sub-${now.getTime()}`,
        planId: plan.id,
        planName: plan.name,
        priceStars: plan.priceStars,
        durationDays: plan.durationDays,
        perks: [...plan.perks],
        startedAt: now.toISOString(),
        expiresAt,
        autoRenew: plan.isRecurring,
        isRecurring: plan.isRecurring,
        groupTitle: db.group?.title ?? 'Design & Product Founders',
        groupLink: db.group?.telegramLink ?? 'https://t.me/founders_club',
      },
    },
    expiresAt,
    plan,
  };
}
