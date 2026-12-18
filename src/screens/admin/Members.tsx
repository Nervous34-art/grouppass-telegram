import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, Trash2, Users, X } from 'lucide-react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { MemberRow } from '../../components/MemberRow';
import { ScreenHeader } from '../../components/ScreenHeader';
import { SegmentedControl } from '../../components/SegmentedControl';
import { ListSkeleton } from '../../components/Skeleton';
import { computeMemberStatus } from '../../lib/format';
import { hapticImpact } from '../../lib/telegram';
import * as api from '../../services/api';
import type { Member, MemberStatus } from '../../types';
import { MemberDetail } from './MemberDetail';

export type MemberFilter = 'all' | MemberStatus;

export interface AdminMembersProps {
  initialFilter?: MemberFilter;
  refreshKey: number;
  onShowToast: (message: string, tone?: 'default' | 'success' | 'error') => void;
}

export function AdminMembers({
  initialFilter = 'all',
  refreshKey,
  onShowToast,
}: AdminMembersProps) {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<MemberFilter>(initialFilter);
  const [search, setSearch] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [bulkConfirmOpen, setBulkConfirmOpen] = useState(false);
  const [removingAll, setRemovingAll] = useState(false);

  useEffect(() => {
    setFilter(initialFilter);
  }, [initialFilter]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getMembers();
      setMembers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load members.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const counts = useMemo(() => {
    let active = 0;
    let expiring_soon = 0;
    let expired = 0;
    for (const m of members) {
      const st = computeMemberStatus(m.expiresAt);
      if (st === 'active') active++;
      else if (st === 'expiring_soon') expiring_soon++;
      else expired++;
    }
    return {
      all: members.length,
      active,
      expiring_soon,
      expired,
    };
  }, [members]);

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      const status = computeMemberStatus(m.expiresAt);
      if (filter !== 'all' && status !== filter) return false;
      if (!q) return true;
      const fullName = `${m.firstName} ${m.lastName ?? ''}`.toLowerCase();
      const uname = (m.username ?? '').toLowerCase();
      const plan = m.planName.toLowerCase();
      return fullName.includes(q) || uname.includes(q) || plan.includes(q);
    });
  }, [members, filter, search]);

  const selectedMember = useMemo(
    () => members.find((m) => m.id === selectedMemberId) ?? null,
    [members, selectedMemberId]
  );

  const handleRemoveAllExpired = async () => {
    setRemovingAll(true);
    try {
      const res = await api.removeAllExpiredMembers();
      setMembers(res.members);
      setBulkConfirmOpen(false);
      onShowToast(
        `Removed ${res.removedCount} expired ${
          res.removedCount === 1 ? 'member' : 'members'
        }`,
        'success'
      );
    } catch {
      onShowToast('Could not remove expired members', 'error');
    } finally {
      setRemovingAll(false);
    }
  };

  return (
    <div>
      <ScreenHeader
        title="Members"
        subtitle={
          !loading && !error
            ? `${members.length} total subscribers`
            : undefined
        }
        rightSlot={
          counts.expired > 0 ? (
            <button
              type="button"
              onClick={() => {
                hapticImpact('light');
                setBulkConfirmOpen(true);
              }}
              className="min-h-[40px] px-2.5 inline-flex items-center gap-1.5 rounded-[10px] text-[13px] font-medium text-[var(--danger)] hover:bg-[var(--danger-bg)] cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Purge expired ({counts.expired})</span>
            </button>
          ) : null
        }
      />

      <div className="px-4 py-4 space-y-3">
        <div className="relative">
          <Search
            className="w-4 h-4 text-[var(--text-hint)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search members"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, @username, or plan"
            className="w-full min-h-[44px] pl-10 pr-10 rounded-[12px] bg-[var(--bg-secondary)] border border-[var(--border)] text-[14px] text-[var(--text)] placeholder:text-[var(--text-hint)]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="w-9 h-9 flex items-center justify-center rounded-full text-[var(--text-hint)] hover:text-[var(--text)] absolute right-1 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <SegmentedControl
          ariaLabel="Filter members by status"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: 'All', count: counts.all },
            { value: 'active', label: 'Active', count: counts.active },
            { value: 'expiring_soon', label: 'Expiring', count: counts.expiring_soon },
            { value: 'expired', label: 'Expired', count: counts.expired },
          ]}
        />

        {loading ? (
          <ListSkeleton rows={5} />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : members.length === 0 ? (
          <EmptyState
            icon={<Users className="w-6 h-6" aria-hidden="true" />}
            title="No members yet"
            description="Share your GroupPass invite link to get your first paying subscribers."
          />
        ) : filteredMembers.length === 0 ? (
          <EmptyState
            icon={<Search className="w-6 h-6" aria-hidden="true" />}
            title="No matching members"
            description="Try a different search query or status filter."
            actionLabel="Clear filters"
            onAction={() => {
              setSearch('');
              setFilter('all');
            }}
          />
        ) : (
          <div className="space-y-2.5">
            {filteredMembers.map((member) => (
              <MemberRow
                key={member.id}
                member={member}
                onSelect={(m) => setSelectedMemberId(m.id)}
              />
            ))}
          </div>
        )}
      </div>

      <MemberDetail
        member={selectedMember}
        onClose={() => setSelectedMemberId(null)}
        onMembersUpdated={setMembers}
        onShowToast={onShowToast}
      />

      <ConfirmDialog
        open={bulkConfirmOpen}
        title="Remove all expired members?"
        body={`This will remove ${counts.expired} expired ${
          counts.expired === 1 ? 'member' : 'members'
        } from the Telegram group automatically.`}
        confirmLabel={`Remove ${counts.expired}`}
        loading={removingAll}
        onCancel={() => setBulkConfirmOpen(false)}
        onConfirm={handleRemoveAllExpired}
      />
    </div>
  );
}
