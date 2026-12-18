import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hasValidationErrors,
  validateBotSettings,
  validatePlanInput,
} from './validation';

test('validatePlanInput rejects missing name, invalid price, invalid duration, and empty perks', () => {
  const errors = validatePlanInput({
    name: '   ',
    priceStars: 0,
    durationDays: 0,
    perks: [''],
    isRecurring: true,
  });

  assert.equal(hasValidationErrors(errors), true);
  assert.ok(errors.name);
  assert.ok(errors.priceStars);
  assert.ok(errors.durationDays);
  assert.ok(errors.perks);
});

test('validatePlanInput accepts valid plan input', () => {
  const errors = validatePlanInput({
    name: 'Pro Circle',
    priceStars: 100,
    durationDays: 30,
    perks: ['Private chat', 'Weekly AMA'],
    isRecurring: true,
  });

  assert.equal(hasValidationErrors(errors), false);
});

test('validateBotSettings enforces grace period 0-7 and valid reminder days', () => {
  const invalid = validateBotSettings({
    autoRemoveExpired: true,
    gracePeriodDays: 9,
    reminderDaysBefore: 3,
  });
  assert.ok(invalid.gracePeriodDays);

  const valid = validateBotSettings({
    autoRemoveExpired: true,
    gracePeriodDays: 2,
    reminderDaysBefore: 7,
  });
  assert.equal(hasValidationErrors(valid), false);
});
