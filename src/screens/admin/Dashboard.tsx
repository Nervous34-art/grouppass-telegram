import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  Copy,
  Layers,
  Plus,
  Sparkles,
  Users,
} from 'lucide-react';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ErrorState } from '../../components/ErrorState';
import { ScreenHeader } from '../../components/ScreenHeader';
import { DashboardSkeleton } from '../../components/Skeleton';
import { StatCard } from '../../components/StatCard';
import { APP_NAME } from '../../config';
import { formatRelativeDate, formatStars, getInitials } from '../../lib/format';
import { hapticImpact } from '../../lib/telegram';
import * as api from '../../services/api';
import type {
  ActivityEvent,
  AdminProfile,
  Group,
  MemberStatus,
  Plan,
  Stats,
} from '../../types';

export interface AdminDashboardProps {
  profile: AdminProfile;
  refreshKey: number;
  onCreatePlan: () => void;
  onViewMembers: (filter?: MemberStatus | 'all') => void;
  onManageGroup: () => void;
  onViewAllActivity: () => void;
  onShowToast: (message: string, tone?: 'default' | 'success' | 'error') => void;
}

export function AdminDashboard({
  profile,
  refreshKey,
  onCreatePlan,
  onViewMembers,
  onManageGroup,
  onViewAllActivity,
  onShowToast,
}: AdminDashboardProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [group, setGroup] = useState<Group | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [activities, setActivities] = useState<ActivityEvent[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getDashboardData();
      setGroup(data.group);
      setStats(data.stats);
      setActivities(data.recentActivities);
      setPlans(data.plans);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const handleConnectGroup = async () => {
    setConnecting(true);
    try {
      await api.connectGroup();
      onShowToast('Connected Design & Product Founders', 'success');
      await load();
    } catch {
      onShowToast('Could not connect group', 'error');
    } finally {
      setConnecting(false);
    }
  };

  const handleCopyInvite = async () => {
    hapticImpact('light');
    if (!group) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(group.inviteLink);
      }
      onShowToast('Invite link copied to clipboard', 'success');
    } catch {
      onShowToast(`Invite link: ${group.inviteLink}`, 'default');
    }
  };

  const activePlans = plans.filter((p) => p.status === 'active');
  const lowestPrice =
    activePlans.length > 0
      ? Math.min(...activePlans.map((p) => p.priceStars))
      : null;

  const totalMembersCount = stats
    ? stats.activeMembers + stats.expiringSoonMembers + stats.expiredMembers
    : 0;

  const maxMonthlyStars = stats
    ? Math.max(1, ...stats.monthlyRevenue.map((m) => m.stars))
    : 1;

  return (
    <div>
      <ScreenHeader
        title={APP_NAME}
        subtitle="Admin console"
        rightSlot={
          <div className="flex items-center gap-2">
            {profile.photoUrl ? (
              <img
                src={profile.photoUrl}
                alt={profile.firstName}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover border border-[var(--border)]"
              />
            ) : (
              <div
                aria-hidden="true"
                className="w-9 h-9 rounded-full bg-[var(--accent)]/15 text-[var(--accent)] text-[13px] font-semibold flex items-center justify-center"
              >
                {getInitials(profile.firstName, profile.lastName)}
              </div>
            )}
          </div>
        }
      />

      <div className="px-4 py-4 space-y-5">
        <div>
          <h2 className="text-[22px] font-semibold tracking-tight text-[var(--text)]">
            Welcome back, {profile.firstName}
          </h2>
          <p className="text-[14px] text-[var(--text-hint)]">
            Manage your paid Telegram community and Stars revenue.
          </p>
        </div>

        {loading ? (
          <DashboardSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : !group ? (
          <Card className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-[12px] bg-[var(--accent)]/15 text-[var(--accent)] flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h3 className="text-[17px] font-semibold text-[var(--text)]">
                  Connect your Telegram group
                </h3>
                <p className="mt-1 text-[14px] text-[var(--text-hint)]">
                  Set up paid access in three quick steps.
                </p>
              </div>
            </div>

            <ol className="space-y-2.5 text-[14px] text-[var(--text)] pl-1">
              <li className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-[var(--bg)] border border-[var(--border)] text-[12px] font-semibold flex items-center justify-center shrink-0 tabular-nums">
                  1
                </span>
                <span>Add @GroupPassDemoBot as a group admin</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-[var(--bg)] border border-[var(--border)] text-[12px] font-semibold flex items-center justify-center shrink-0 tabular-nums">
                  2
                </span>
                <span>Grant permission to invite &amp; remove members</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-[var(--bg)] border border-[var(--border)] text-[12px] font-semibold flex items-center justify-center shrink-0 tabular-nums">
                  3
                </span>
                <span>Publish your Telegram Stars plans</span>
              </li>
            </ol>

            <Button
              fullWidth
              size="lg"
              loading={connecting}
              onClick={handleConnectGroup}
            >
              Connect a group
            </Button>
          </Card>
        ) : (
          <>
            <Card>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-[16px] font-semibold text-[var(--text)] leading-snug">
                      {group.title}
                    </h3>
                    <Badge tone="active" />
                  </div>
                  <p className="mt-1 text-[13px] text-[var(--text-hint)] tabular-nums">
                    {totalMembersCount} members ·{' '}
                    {lowestPrice !== null
                      ? `From ${formatStars(lowestPrice)}`
                      : 'No active plan'}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  onClick={onManageGroup}
                  className="!px-2.5 !min-h-[38px] -mr-1.5 -mt-1 shrink-0"
                >
                  Manage
                </Button>
              </div>
            </Card>

            {stats && (
              <section aria-label="Key metrics" className="grid grid-cols-2 gap-3">
                <StatCard
                  label="Active members"
                  value={stats.activeMembers}
                  sublabel="In good standing"
                  onClick={() => onViewMembers('active')}
                />
                <StatCard
                  label="Expiring in 7 days"
                  value={stats.expiringSoonMembers}
                  sublabel="Need renewal"
                  onClick={() => onViewMembers('expiring_soon')}
                />
                <StatCard
                  label="Expired"
                  value={stats.expiredMembers}
                  sublabel="Pending removal"
                  onClick={() => onViewMembers('expired')}
                />
                <StatCard
                  label="Total earned"
                  value={formatStars(stats.totalStarsEarned)}
                  sublabel="All-time Stars"
                />
              </section>
            )}

            <section aria-label="Quick actions" className="grid grid-cols-3 gap-2">
              <Button
                variant="primary"
                onClick={onCreatePlan}
                className="!px-1.5 !gap-1 text-[12px]"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>New plan</span>
              </Button>
              <Button
                variant="secondary"
                onClick={handleCopyInvite}
                className="!px-1.5 !gap-1 text-[12px]"
              >
                <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Invite</span>
              </Button>
              <Button
                variant="secondary"
                onClick={() => onViewMembers('all')}
                className="!px-1.5 !gap-1 text-[12px]"
              >
                <Users className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Members</span>
              </Button>
            </section>

            {stats && (
              <Card>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-[16px] font-semibold text-[var(--text)]">
                      Stars revenue
                    </h3>
                    <p className="text-[12px] text-[var(--text-hint)]">
                      Last 6 months
                    </p>
                  </div>
                  <span className="text-[13px] font-semibold text-[var(--text)] tabular-nums">
                    {formatStars(
                      stats.monthlyRevenue[stats.monthlyRevenue.length - 1]?.stars ?? 0
                    )}{' '}
                    this month
                  </span>
                </div>

                <div
                  className="mt-4 grid grid-cols-6 gap-2 items-end h-32 pt-4"
                  role="img"
                  aria-label="Monthly Telegram Stars revenue over the last 6 months"
                >
                  {stats.monthlyRevenue.map((item, idx) => {
                    const heightPct = Math.max(
                      14,
                      Math.round((item.stars / maxMonthlyStars) * 100)
                    );
                    const isLatest = idx === stats.monthlyRevenue.length - 1;
                    return (
                      <div
                        key={item.month}
                        className="flex flex-col items-center justify-end h-full min-w-0"
                      >
                        <span className="text-[10px] text-[var(--text-hint)] tabular-nums mb-1 truncate">
                          {item.stars}
                        </span>
                        <div className="w-full flex-1 flex items-end">
                          <div
                            className={`w-full rounded-t-[6px] transition-all duration-300 ${
                              isLatest
                                ? 'bg-[var(--accent)]'
                                : 'bg-[var(--accent)]/35'
                            }`}
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                        <span className="mt-1.5 text-[11px] font-medium text-[var(--text-hint)]">
                          {item.month}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </Card>
            )}

            <Card>
              <div className="flex items-center justify-between gap-2 mb-2">
                <h3 className="text-[16px] font-semibold text-[var(--text)]">
                  Recent activity
                </h3>
                {activities.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      hapticImpact('light');
                      onViewAllActivity();
                    }}
                    className="min-h-[36px] px-2 inline-flex items-center gap-1 text-[13px] font-medium text-[var(--link)] hover:underline cursor-pointer"
                  >
                    <span>View all</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              {activities.length === 0 ? (
                <div className="py-4 text-center text-[14px] text-[var(--text-hint)]">
                  No recent events yet.
                </div>
              ) : (
                <ul className="divide-y divide-[var(--border)]">
                  {activities.slice(0, 5).map((act) => (
                    <li
                      key={act.id}
                      className="py-2.5 flex items-start justify-between gap-3 text-[14px]"
                    >
                      <span className="text-[var(--text)] leading-snug">
                        {act.text}
                        {typeof act.stars === 'number' && (
                          <span className="text-[var(--text-hint)] tabular-nums">
                            {' '}
                            — {formatStars(act.stars)}
                          </span>
                        )}
                      </span>
                      <span className="text-[12px] text-[var(--text-hint)] whitespace-nowrap shrink-0 tabular-nums mt-0.5">
                        {formatRelativeDate(act.createdAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            {plans.length === 0 && (
              <Card className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Layers className="w-5 h-5 text-[var(--accent)] shrink-0" aria-hidden="true" />
                  <p className="text-[14px] text-[var(--text)] truncate">
                    Create your first subscription plan
                  </p>
                </div>
                <Button onClick={onCreatePlan}>New plan</Button>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  );
}
