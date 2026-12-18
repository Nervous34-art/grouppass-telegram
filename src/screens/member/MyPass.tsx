import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  ExternalLink,
  Lock,
  RefreshCw,
  Shield,
} from 'lucide-react';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { ProgressRing } from '../../components/ProgressRing';
import { ScreenHeader } from '../../components/ScreenHeader';
import { ListSkeleton } from '../../components/Skeleton';
import { APP_NAME } from '../../config';
import {
  computeMemberStatus,
  daysRemaining,
  formatExpiryLabel,
  formatFullDate,
  formatStars,
} from '../../lib/format';
import { hapticImpact, openTelegramUrl } from '../../lib/telegram';
import * as api from '../../services/api';
import type { Group, Subscription } from '../../types';

export interface MemberMyPassProps {
  refreshKey: number;
  onGoToPlans: () => void;
  onShowToast: (message: string, tone?: 'default' | 'success' | 'error') => void;
}

export function MemberMyPass({
  refreshKey,
  onGoToPlans,
  onShowToast,
}: MemberMyPassProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [group, setGroup] = useState<Group | null>(null);
  const [togglingRenew, setTogglingRenew] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getMemberPassData();
      setSubscription(data.subscription);
      setGroup(data.group);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load your pass.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const handleToggleAutoRenew = async () => {
    if (!subscription) return;
    hapticImpact('light');
    setTogglingRenew(true);
    try {
      const updated = await api.toggleMemberAutoRenew();
      setSubscription(updated);
      onShowToast(
        updated?.autoRenew
          ? 'Auto-renew enabled'
          : 'Auto-renew turned off',
        'success'
      );
    } catch {
      onShowToast('Could not update auto-renew', 'error');
    } finally {
      setTogglingRenew(false);
    }
  };

  const status = subscription
    ? computeMemberStatus(subscription.expiresAt)
    : null;
  const isExpired = status === 'expired';

  const daysLeft = subscription
    ? Math.max(0, daysRemaining(subscription.expiresAt))
    : 0;
  const progress =
    subscription && subscription.durationDays > 0
      ? Math.max(0, Math.min(1, daysLeft / subscription.durationDays))
      : 0;

  return (
    <div>
      <ScreenHeader
        title="My Pass"
        subtitle={group?.title ?? APP_NAME}
      />

      <div className="px-4 py-4 space-y-4">
        {loading ? (
          <ListSkeleton rows={3} />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : !subscription ? (
          <EmptyState
            icon={<Shield className="w-6 h-6" aria-hidden="true" />}
            title="No active pass"
            description="Choose a Telegram Stars subscription plan to unlock private group access."
            actionLabel="Browse plans"
            onAction={onGoToPlans}
          />
        ) : isExpired ? (
          <>
            <Card className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Badge tone="expired" />
                  <h2 className="mt-2 text-[20px] font-semibold text-[var(--text)]">
                    {subscription.planName}
                  </h2>
                  <p className="mt-1 text-[14px] text-[var(--text-hint)]">
                    Your pass {formatExpiryLabel(subscription.expiresAt)}.
                  </p>
                </div>
              </div>
              <Button fullWidth size="lg" onClick={onGoToPlans}>
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                Renew access
              </Button>
            </Card>

            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-semibold text-[var(--text)]">
                  Locked perks
                </h3>
                <span className="text-[12px] text-[var(--text-hint)]">
                  Renew to unlock
                </span>
              </div>
              <ul className="space-y-2.5 select-none">
                {subscription.perks.map((perk, idx) => (
                  <li
                    key={idx}
                    className="flex items-center gap-2.5 text-[14px] text-[var(--text-hint)]"
                  >
                    <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="blur-[2px] opacity-75">{perk}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </>
        ) : (
          <>
            <Card className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <Badge tone={status === 'expiring_soon' ? 'expiring_soon' : 'active'} />
                  <h2 className="mt-2 text-[20px] font-semibold text-[var(--text)] truncate">
                    {subscription.planName}
                  </h2>
                  <p className="mt-1 text-[14px] text-[var(--text-hint)] tabular-nums">
                    {subscription.autoRenew
                      ? `Renews ${formatExpiryLabel(subscription.expiresAt)}`
                      : `Expires on ${formatFullDate(subscription.expiresAt)}`}
                  </p>
                  <p className="mt-0.5 text-[13px] font-medium text-[var(--text)] tabular-nums">
                    {formatStars(subscription.priceStars)}
                  </p>
                </div>

                <ProgressRing
                  progress={progress}
                  label={`${daysLeft}d`}
                  sublabel="left"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <Button fullWidth onClick={onGoToPlans}>
                  Renew now
                </Button>
                <Button
                  variant="secondary"
                  fullWidth
                  onClick={() =>
                    openTelegramUrl(subscription.groupLink, (msg) =>
                      onShowToast(msg, 'default')
                    )
                  }
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  Open group
                </Button>
              </div>
            </Card>

            {subscription.isRecurring && (
              <Card>
                <label className="flex items-center justify-between gap-3 cursor-pointer min-h-[44px]">
                  <div>
                    <div className="text-[14px] font-semibold text-[var(--text)]">
                      Auto-renew with Stars
                    </div>
                    <div className="text-[12px] text-[var(--text-hint)]">
                      {subscription.autoRenew
                        ? 'Your pass will renew automatically before expiry'
                        : 'You will receive a reminder before access ends'}
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={subscription.autoRenew}
                    disabled={togglingRenew}
                    onChange={handleToggleAutoRenew}
                    className="w-5 h-5 accent-[var(--accent)] cursor-pointer shrink-0"
                  />
                </label>
              </Card>
            )}

            <Card className="space-y-3">
              <h3 className="text-[15px] font-semibold text-[var(--text)]">
                Included in your pass
              </h3>
              <ul className="space-y-2.5">
                {subscription.perks.map((perk, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-[14px] text-[var(--text)]"
                  >
                    <Check
                      className="w-4 h-4 text-[var(--success)] mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
