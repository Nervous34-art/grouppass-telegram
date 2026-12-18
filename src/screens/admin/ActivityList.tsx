import React, { useCallback, useEffect, useState } from 'react';
import { Activity } from 'lucide-react';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { ScreenHeader } from '../../components/ScreenHeader';
import { ListSkeleton } from '../../components/Skeleton';
import { formatRelativeDate, formatStars } from '../../lib/format';
import * as api from '../../services/api';
import type { ActivityEvent } from '../../types';

export interface ActivityListProps {
  onBack: () => void;
}

export function ActivityList({ onBack }: ActivityListProps) {
  const [activities, setActivities] = useState<ActivityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getDashboardData();
      setActivities(data.recentActivities);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load activity.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <ScreenHeader title="Activity log" onBack={onBack} />
      <div className="px-4 py-4">
        {loading ? (
          <ListSkeleton rows={5} />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : activities.length === 0 ? (
          <EmptyState
            icon={<Activity className="w-6 h-6" aria-hidden="true" />}
            title="No activity yet"
            description="Subscriptions, renewals, and member removals will appear here."
          />
        ) : (
          <Card>
            <ul className="divide-y divide-[var(--border)]">
              {activities.map((act) => (
                <li
                  key={act.id}
                  className="py-3 flex items-start justify-between gap-3 text-[14px]"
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
          </Card>
        )}
      </div>
    </div>
  );
}
