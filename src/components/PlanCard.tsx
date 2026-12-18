import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Edit3,
  MoreVertical,
  PauseCircle,
  PlayCircle,
  Repeat,
  Trash2,
} from 'lucide-react';
import { formatDuration, formatStars } from '../lib/format';
import { hapticImpact } from '../lib/telegram';
import type { Plan } from '../types';
import { Badge } from './Badge';
import { Button } from './Button';
import { Card } from './Card';

export interface AdminPlanCardProps {
  mode: 'admin';
  plan: Plan;
  onEdit: (plan: Plan) => void;
  onDuplicate: (plan: Plan) => void;
  onToggleStatus: (plan: Plan) => void;
  onDelete: (plan: Plan) => void;
}

export interface MemberPlanCardProps {
  mode: 'member';
  plan: Plan;
  isCurrentPlan?: boolean;
  loading?: boolean;
  onPay: (plan: Plan) => void;
}

export type PlanCardProps = AdminPlanCardProps | MemberPlanCardProps;

export function PlanCard(props: PlanCardProps) {
  const { plan } = props;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen]);

  return (
    <Card className="relative">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-[17px] font-semibold text-[var(--text)] truncate">
              {plan.name}
            </h3>
            {props.mode === 'admin' && (
              <Badge tone={plan.status === 'active' ? 'active' : 'paused'} />
            )}
            {props.mode === 'member' && props.isCurrentPlan && (
              <Badge tone="active" label="Current plan" />
            )}
          </div>

          <div className="mt-1.5 flex items-baseline gap-2 flex-wrap">
            <span className="text-[22px] font-semibold text-[var(--text)] tabular-nums">
              {formatStars(plan.priceStars)}
            </span>
            <span className="text-[13px] text-[var(--text-hint)]">
              / {formatDuration(plan.durationDays)}
            </span>
            {plan.isRecurring && (
              <span className="inline-flex items-center gap-1 text-[12px] text-[var(--text-hint)]">
                <Repeat className="w-3 h-3" aria-hidden="true" />
                Auto-renew
              </span>
            )}
          </div>
        </div>

        {props.mode === 'admin' && (
          <div className="relative shrink-0" ref={menuRef}>
            <button
              type="button"
              aria-label={`Actions for ${plan.name}`}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              onClick={() => {
                hapticImpact('light');
                setMenuOpen((prev) => !prev);
              }}
              className="min-w-[44px] min-h-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-full text-[var(--text-hint)] hover:bg-[var(--bg)] hover:text-[var(--text)] cursor-pointer"
            >
              <MoreVertical className="w-5 h-5" aria-hidden="true" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                aria-label={`${plan.name} actions`}
                className="absolute right-0 top-10 z-20 w-44 rounded-[14px] bg-[var(--surface-elevated)] border border-[var(--border)] shadow-xl py-1"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    props.onEdit(plan);
                  }}
                  className="w-full min-h-[44px] px-3.5 flex items-center gap-2.5 text-[14px] text-[var(--text)] hover:bg-[var(--bg-secondary)] cursor-pointer text-left"
                >
                  <Edit3 className="w-4 h-4 text-[var(--text-hint)]" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    props.onDuplicate(plan);
                  }}
                  className="w-full min-h-[44px] px-3.5 flex items-center gap-2.5 text-[14px] text-[var(--text)] hover:bg-[var(--bg-secondary)] cursor-pointer text-left"
                >
                  <Copy className="w-4 h-4 text-[var(--text-hint)]" aria-hidden="true" />
                  Duplicate
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    props.onToggleStatus(plan);
                  }}
                  className="w-full min-h-[44px] px-3.5 flex items-center gap-2.5 text-[14px] text-[var(--text)] hover:bg-[var(--bg-secondary)] cursor-pointer text-left"
                >
                  {plan.status === 'active' ? (
                    <>
                      <PauseCircle className="w-4 h-4 text-[var(--text-hint)]" aria-hidden="true" />
                      Pause
                    </>
                  ) : (
                    <>
                      <PlayCircle className="w-4 h-4 text-[var(--text-hint)]" aria-hidden="true" />
                      Resume
                    </>
                  )}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    props.onDelete(plan);
                  }}
                  className="w-full min-h-[44px] px-3.5 flex items-center gap-2.5 text-[14px] text-[var(--danger)] hover:bg-[var(--danger-bg)] cursor-pointer text-left"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  Delete
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {props.mode === 'admin' ? (
        <div className="mt-3 pt-3 border-t border-[var(--border)] flex items-center justify-between text-[13px] text-[var(--text-hint)]">
          <span className="tabular-nums">
            {plan.perks.length} {plan.perks.length === 1 ? 'perk' : 'perks'}
          </span>
          <span className="tabular-nums font-medium text-[var(--text)]">
            {plan.subscriberCount} active{' '}
            {plan.subscriberCount === 1 ? 'member' : 'members'}
          </span>
        </div>
      ) : (
        <>
          {plan.perks.length > 0 && (
            <ul className="mt-3 space-y-2 border-t border-[var(--border)] pt-3">
              {plan.perks.map((perk, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-[14px] text-[var(--text)]"
                >
                  <Check
                    className="w-4 h-4 text-[var(--success)] mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4">
            <Button
              fullWidth
              size="lg"
              loading={props.loading}
              onClick={() => props.onPay(plan)}
            >
              {props.isCurrentPlan
                ? `Extend with ${formatStars(plan.priceStars)}`
                : `Pay with ${formatStars(plan.priceStars)}`}
            </Button>
          </div>
        </>
      )}
    </Card>
  );
}
