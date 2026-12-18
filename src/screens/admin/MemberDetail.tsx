import React, { useState } from 'react';
import { Bell, CalendarPlus, UserMinus } from 'lucide-react';
import { Badge } from '../../components/Badge';
import { BottomSheet } from '../../components/BottomSheet';
import { Button } from '../../components/Button';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import {
  computeMemberStatus,
  formatExpiryLabel,
  formatFullDate,
  formatStars,
  getInitials,
} from '../../lib/format';
import * as api from '../../services/api';
import type { Member } from '../../types';

export interface MemberDetailProps {
  member: Member | null;
  onClose: () => void;
  onMembersUpdated: (members: Member[]) => void;
  onShowToast: (message: string, tone?: 'default' | 'success' | 'error') => void;
}

export function MemberDetail({
  member,
  onClose,
  onMembersUpdated,
  onShowToast,
}: MemberDetailProps) {
  const [reminding, setReminding] = useState(false);
  const [extending, setExtending] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [removing, setRemoving] = useState(false);

  if (!member) {
    return null;
  }

  const fullName = `${member.firstName}${member.lastName ? ` ${member.lastName}` : ''}`;
  const status = computeMemberStatus(member.expiresAt);

  const handleSendReminder = async () => {
    setReminding(true);
    try {
      await api.sendMemberReminder(member.id);
      onShowToast(`Sent renewal reminder to ${member.firstName}`, 'success');
    } catch {
      onShowToast('Could not send reminder', 'error');
    } finally {
      setReminding(false);
    }
  };

  const handleExtend7Days = async () => {
    setExtending(true);
    try {
      const updated = await api.extendMember(member.id, 7);
      onMembersUpdated(updated);
      onShowToast(`Extended ${member.firstName}'s access by 7 days`, 'success');
    } catch {
      onShowToast('Could not extend access', 'error');
    } finally {
      setExtending(false);
    }
  };

  const handleRemove = async () => {
    setRemoving(true);
    try {
      const updated = await api.removeMember(member.id);
      onMembersUpdated(updated);
      setConfirmRemove(false);
      onClose();
      onShowToast(`Removed ${member.firstName} from the group`, 'success');
    } catch {
      onShowToast('Could not remove member', 'error');
    } finally {
      setRemoving(false);
    }
  };

  return (
    <>
      <BottomSheet
        open={Boolean(member)}
        onClose={onClose}
        title="Member details"
        footer={
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="secondary"
                loading={reminding}
                onClick={handleSendReminder}
              >
                <Bell className="w-4 h-4" aria-hidden="true" />
                Send reminder
              </Button>
              <Button
                variant="primary"
                loading={extending}
                onClick={handleExtend7Days}
              >
                <CalendarPlus className="w-4 h-4" aria-hidden="true" />
                Extend 7 days
              </Button>
            </div>
            <Button
              variant="destructive"
              fullWidth
              onClick={() => setConfirmRemove(true)}
            >
              <UserMinus className="w-4 h-4" aria-hidden="true" />
              Remove now
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-full bg-[var(--accent)]/15 text-[var(--accent)] text-[16px] font-semibold flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              {getInitials(member.firstName, member.lastName)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-[17px] font-semibold text-[var(--text)] truncate">
                  {fullName}
                </h3>
                <Badge tone={status} />
              </div>
              <p className="text-[13px] text-[var(--text-hint)]">
                {member.username ? `@${member.username}` : 'No username'} · ID{' '}
                <span className="tabular-nums">{member.telegramId}</span>
              </p>
            </div>
          </div>

          <div className="rounded-[14px] bg-[var(--bg-secondary)] border border-[var(--border)] p-3.5 space-y-2 text-[14px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[var(--text-hint)]">Current plan</span>
              <span className="font-medium text-[var(--text)]">{member.planName}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[var(--text-hint)]">Joined</span>
              <span className="tabular-nums text-[var(--text)]">
                {formatFullDate(member.joinedAt)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[var(--text-hint)]">Access status</span>
              <span className="tabular-nums font-medium text-[var(--text)]">
                {formatFullDate(member.expiresAt)} ({formatExpiryLabel(member.expiresAt)})
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[var(--text-hint)]">Auto-renew</span>
              <span className="text-[var(--text)]">
                {member.autoRenew ? 'Enabled' : 'Off'}
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-[14px] font-semibold text-[var(--text)] mb-2">
              Payment history
            </h4>
            <ul className="divide-y divide-[var(--border)] rounded-[14px] bg-[var(--bg-secondary)] border border-[var(--border)] px-3.5">
              {member.payments.map((pay) => (
                <li
                  key={pay.id}
                  className="py-2.5 flex items-center justify-between gap-2 text-[13px]"
                >
                  <div>
                    <div className="font-medium text-[var(--text)]">{pay.planName}</div>
                    <div className="text-[12px] text-[var(--text-hint)] tabular-nums">
                      {formatFullDate(pay.paidAt)}
                    </div>
                  </div>
                  <span className="font-semibold text-[var(--text)] tabular-nums">
                    {formatStars(pay.amountStars)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </BottomSheet>

      <ConfirmDialog
        open={confirmRemove}
        title={`Remove ${member.firstName}?`}
        body="They will lose access to the Telegram group immediately. You can still send a new invite link later."
        confirmLabel="Remove member"
        loading={removing}
        onCancel={() => setConfirmRemove(false)}
        onConfirm={handleRemove}
      />
    </>
  );
}
