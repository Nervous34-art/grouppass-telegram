import type { MemberStatus } from '../types';

const MS_PER_HOUR = 3600 * 1000;
const MS_PER_DAY = 24 * MS_PER_HOUR;

export function formatStars(amount: number, variant: 'star' | 'word' = 'star'): string {
  const rounded = Math.max(0, Math.round(amount));
  const formatted = rounded.toLocaleString('en-US');
  return variant === 'word' ? `${formatted} Stars` : `${formatted} ⭐`;
}

export function formatDuration(days: number): string {
  if (days === 7) return '1 week';
  if (days === 30) return '1 month';
  if (days === 90) return '3 months';
  if (days === 180) return '6 months';
  if (days === 365) return '1 year';
  return days === 1 ? '1 day' : `${days} days`;
}

export function daysRemaining(expiresAtIso: string, now: Date = new Date()): number {
  const target = new Date(expiresAtIso).getTime();
  const diff = target - now.getTime();
  return Math.ceil(diff / MS_PER_DAY);
}

export function computeMemberStatus(expiresAtIso: string, now: Date = new Date()): MemberStatus {
  const target = new Date(expiresAtIso).getTime();
  const diff = target - now.getTime();
  if (diff <= 0) {
    return 'expired';
  }
  if (diff <= 7 * MS_PER_DAY) {
    return 'expiring_soon';
  }
  return 'active';
}

export function formatRelativeDate(isoDate: string, now: Date = new Date()): string {
  const targetMs = new Date(isoDate).getTime();
  const diffMs = targetMs - now.getTime();
  const absMs = Math.abs(diffMs);

  if (diffMs >= 0) {
    if (absMs < MS_PER_DAY) {
      const hours = Math.max(1, Math.round(absMs / MS_PER_HOUR));
      return hours < 24 ? `in ${hours}h` : 'today';
    }
    const days = Math.ceil(diffMs / MS_PER_DAY);
    return days === 1 ? 'in 1 day' : `in ${days} days`;
  }

  if (absMs < MS_PER_HOUR) {
    const mins = Math.max(1, Math.round(absMs / (60 * 1000)));
    return `${mins}m ago`;
  }
  if (absMs < MS_PER_DAY) {
    const hours = Math.max(1, Math.round(absMs / MS_PER_HOUR));
    return `${hours}h ago`;
  }
  const days = Math.floor(absMs / MS_PER_DAY);
  if (days === 1) return '1 day ago';
  return `${days} days ago`;
}

export function formatExpiryLabel(expiresAtIso: string, now: Date = new Date()): string {
  const targetMs = new Date(expiresAtIso).getTime();
  const diffMs = targetMs - now.getTime();
  if (diffMs <= 0) {
    const days = Math.max(1, Math.ceil(Math.abs(diffMs) / MS_PER_DAY));
    return days === 1 ? 'expired 1 day ago' : `expired ${days} days ago`;
  }
  const days = Math.ceil(diffMs / MS_PER_DAY);
  if (days <= 1) return 'expires today';
  return `in ${days} days`;
}

export function formatShortDate(isoDate: string): string {
  const d = new Date(isoDate);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatFullDate(isoDate: string): string {
  const d = new Date(isoDate);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getInitials(firstName: string, lastName?: string): string {
  const first = (firstName || '').trim().charAt(0).toUpperCase();
  const last = (lastName || '').trim().charAt(0).toUpperCase();
  return (first + last) || 'G';
}
