import React from 'react';
import { ChevronRight } from 'lucide-react';
import {
  computeMemberStatus,
  formatExpiryLabel,
  getInitials,
} from '../lib/format';
import { hapticImpact } from '../lib/telegram';
import type { Member } from '../types';
import { Badge } from './Badge';

export interface MemberRowProps {
  member: Member;
  onSelect: (member: Member) => void;
}

export function MemberRow({ member, onSelect }: MemberRowProps) {
  const status = computeMemberStatus(member.expiresAt);
  const fullName = `${member.firstName}${member.lastName ? ` ${member.lastName}` : ''}`;
  const initials = getInitials(member.firstName, member.lastName);

  return (
    <button
      type="button"
      onClick={() => {
        hapticImpact('light');
        onSelect(member);
      }}
      className="w-full min-h-[68px] p-3.5 rounded-[16px] bg-[var(--bg-secondary)] border border-[var(--border)] flex items-center gap-3 text-left transition-transform duration-150 ease-out active:scale-[0.99] hover:brightness-[0.98] cursor-pointer"
    >
      <div
        className="w-10 h-10 rounded-full bg-[var(--accent)]/15 text-[var(--accent)] font-semibold text-[14px] flex items-center justify-center shrink-0"
        aria-hidden="true"
      >
        {initials}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[15px] font-semibold text-[var(--text)] truncate">
            {fullName}
          </span>
          <Badge tone={status} />
        </div>
        <div className="mt-1 flex items-center justify-between gap-2 text-[13px] text-[var(--text-hint)]">
          <span className="truncate">
            {member.username ? `@${member.username}` : 'No username'} · {member.planName}
          </span>
          <span className="shrink-0 tabular-nums">
            {formatExpiryLabel(member.expiresAt)}
          </span>
        </div>
      </div>

      <ChevronRight className="w-4 h-4 text-[var(--text-hint)] shrink-0" aria-hidden="true" />
    </button>
  );
}
