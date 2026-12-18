import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, PauseCircle } from 'lucide-react';

export type BadgeTone = 'active' | 'expiring_soon' | 'expired' | 'paused';

export interface BadgeProps {
  tone: BadgeTone;
  label?: string;
}

const BADGE_CONFIG: Record<
  BadgeTone,
  { defaultLabel: string; style: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  active: {
    defaultLabel: 'Active',
    style: 'bg-[var(--success-bg)] text-[var(--success)]',
    Icon: CheckCircle2,
  },
  expiring_soon: {
    defaultLabel: 'Expiring soon',
    style: 'bg-[var(--warning-bg)] text-[var(--warning)]',
    Icon: Clock,
  },
  expired: {
    defaultLabel: 'Expired',
    style: 'bg-[var(--neutral-badge-bg)] text-[var(--neutral-badge)]',
    Icon: AlertTriangle,
  },
  paused: {
    defaultLabel: 'Paused',
    style: 'bg-[var(--neutral-badge-bg)] text-[var(--neutral-badge)]',
    Icon: PauseCircle,
  },
};

export function Badge({ tone, label }: BadgeProps) {
  const cfg = BADGE_CONFIG[tone];
  const Icon = cfg.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12px] font-medium leading-tight whitespace-nowrap shrink-0 ${cfg.style}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label ?? cfg.defaultLabel}</span>
    </span>
  );
}
