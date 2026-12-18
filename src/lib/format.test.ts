import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeMemberStatus,
  formatDuration,
  formatExpiryLabel,
  formatRelativeDate,
  formatStars,
  getInitials,
} from './format';

test('formatStars formats amounts cleanly in Stars', () => {
  assert.equal(formatStars(50), '50 ⭐');
  assert.equal(formatStars(1250), '1,250 ⭐');
  assert.equal(formatStars(50, 'word'), '50 Stars');
});

test('formatDuration converts standard day intervals and custom days', () => {
  assert.equal(formatDuration(7), '1 week');
  assert.equal(formatDuration(30), '1 month');
  assert.equal(formatDuration(90), '3 months');
  assert.equal(formatDuration(180), '6 months');
  assert.equal(formatDuration(365), '1 year');
  assert.equal(formatDuration(45), '45 days');
});

test('computeMemberStatus distinguishes active, expiring_soon, and expired', () => {
  const now = new Date('2026-06-01T12:00:00.000Z');
  assert.equal(computeMemberStatus('2026-06-15T12:00:00.000Z', now), 'active');
  assert.equal(computeMemberStatus('2026-06-08T12:00:00.000Z', now), 'expiring_soon');
  assert.equal(computeMemberStatus('2026-06-03T12:00:00.000Z', now), 'expiring_soon');
  assert.equal(computeMemberStatus('2026-06-01T12:00:00.000Z', now), 'expired');
  assert.equal(computeMemberStatus('2026-05-29T12:00:00.000Z', now), 'expired');
});

test('formatRelativeDate and formatExpiryLabel handle future and past dates', () => {
  const now = new Date('2026-06-01T12:00:00.000Z');
  assert.equal(formatRelativeDate('2026-06-01T10:00:00.000Z', now), '2h ago');
  assert.equal(formatExpiryLabel('2026-06-13T12:00:00.000Z', now), 'in 12 days');
  assert.equal(formatExpiryLabel('2026-05-29T12:00:00.000Z', now), 'expired 3 days ago');
});

test('getInitials extracts uppercase initials', () => {
  assert.equal(getInitials('Alex', 'Morgan'), 'AM');
  assert.equal(getInitials('Alice'), 'A');
  assert.equal(getInitials(''), 'G');
});
