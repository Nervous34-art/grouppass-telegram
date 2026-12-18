import test from 'node:test';
import assert from 'node:assert/strict';
import { createSeedDatabase } from '../mocks/data';
import {
  applyDeletePlan,
  applyDuplicatePlan,
  applyExtendMember,
  applyMemberPaymentSuccess,
  applyRemoveAllExpiredMembers,
  applySavePlan,
  applyTogglePlanStatus,
  computeStats,
} from './mockMutations';

test('computeStats accurately counts active, expiring soon, and expired members', () => {
  const now = new Date('2026-06-01T12:00:00.000Z');
  const db = createSeedDatabase(now);
  const stats = computeStats(db, now);

  assert.equal(stats.activeMembers, 8);
  assert.equal(stats.expiringSoonMembers, 4);
  assert.equal(stats.expiredMembers, 4);
  assert.equal(stats.monthlyRevenue.length, 6);
});

test('plan lifecycle mutations create, duplicate, pause, and delete plans', () => {
  const now = new Date('2026-06-01T12:00:00.000Z');
  let db = createSeedDatabase(now);

  const created = applySavePlan(
    db,
    {
      name: 'Annual Guild',
      priceStars: 450,
      durationDays: 365,
      perks: ['All-access pass'],
      isRecurring: true,
    },
    now
  );
  db = created.db;
  assert.equal(db.plans[0].name, 'Annual Guild');
  assert.equal(db.plans.length, 4);

  const duplicated = applyDuplicatePlan(db, created.plan.id, new Date(now.getTime() + 1000));
  db = duplicated.db;
  assert.equal(db.plans.length, 5);
  assert.equal(duplicated.plan?.status, 'paused');

  db = applyTogglePlanStatus(db, created.plan.id);
  assert.equal(db.plans.find((p) => p.id === created.plan.id)?.status, 'paused');

  db = applyDeletePlan(db, created.plan.id);
  assert.equal(db.plans.length, 4);
});

test('extendMember and removeAllExpiredMembers update member expiry and counts', () => {
  const now = new Date('2026-06-01T12:00:00.000Z');
  let db = createSeedDatabase(now);

  // mem-13 is expired (-3 days). Extending by 7 days should make it active/expiring_soon (>= now + 7 days)
  db = applyExtendMember(db, 'mem-13', 7, now);
  const statsAfterExtend = computeStats(db, now);
  assert.equal(statsAfterExtend.expiredMembers, 3);

  const removed = applyRemoveAllExpiredMembers(db, now);
  assert.equal(removed.removedCount, 3);
  const statsAfterPurge = computeStats(removed.db, now);
  assert.equal(statsAfterPurge.expiredMembers, 0);
});

test('member payment updates totalStarsEarned and active subscription', () => {
  const now = new Date('2026-06-01T12:00:00.000Z');
  const db = createSeedDatabase(now);
  const initialStars = db.totalStarsEarned;

  const result = applyMemberPaymentSuccess(db, 'plan-quarterly', now);
  assert.equal(result.db.totalStarsEarned, initialStars + 120);
  assert.equal(result.db.memberSubscription?.planId, 'plan-quarterly');
  assert.equal(result.db.memberSubscription?.priceStars, 120);
});
