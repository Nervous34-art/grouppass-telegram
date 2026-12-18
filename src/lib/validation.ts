import type { BotSettings, PlanInput } from '../types';

export interface PlanValidationErrors {
  name?: string;
  priceStars?: string;
  durationDays?: string;
  perks?: string;
}

export interface SettingsValidationErrors {
  gracePeriodDays?: string;
  reminderDaysBefore?: string;
}

export function validatePlanInput(input: PlanInput): PlanValidationErrors {
  const errors: PlanValidationErrors = {};
  const trimmedName = input.name.trim();

  if (!trimmedName) {
    errors.name = 'Plan name is required.';
  } else if (trimmedName.length > 48) {
    errors.name = 'Plan name must be 48 characters or fewer.';
  }

  if (!Number.isFinite(input.priceStars) || input.priceStars < 1 || !Number.isInteger(input.priceStars)) {
    errors.priceStars = 'Price must be at least 1 ⭐.';
  } else if (input.priceStars > 100000) {
    errors.priceStars = 'Price cannot exceed 100,000 ⭐.';
  }

  if (!Number.isFinite(input.durationDays) || input.durationDays < 1 || !Number.isInteger(input.durationDays)) {
    errors.durationDays = 'Duration must be at least 1 day.';
  } else if (input.durationDays > 1095) {
    errors.durationDays = 'Duration cannot exceed 1,095 days.';
  }

  if (input.perks.length > 8) {
    errors.perks = 'You can include up to 8 perks.';
  } else if (input.perks.some((perk) => perk.trim().length === 0)) {
    errors.perks = 'Remove or fill in empty perk rows.';
  }

  return errors;
}

export function hasValidationErrors(errors: object): boolean {
  return Object.values(errors).some(Boolean);
}

export function validateBotSettings(settings: BotSettings): SettingsValidationErrors {
  const errors: SettingsValidationErrors = {};
  if (
    !Number.isInteger(settings.gracePeriodDays) ||
    settings.gracePeriodDays < 0 ||
    settings.gracePeriodDays > 7
  ) {
    errors.gracePeriodDays = 'Grace period must be between 0 and 7 days.';
  }
  if (![1, 3, 7].includes(settings.reminderDaysBefore)) {
    errors.reminderDaysBefore = 'Reminder must be 1, 3, or 7 days before expiry.';
  }
  return errors;
}
