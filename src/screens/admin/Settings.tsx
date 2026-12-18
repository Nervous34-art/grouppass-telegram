import React, { useCallback, useEffect, useState } from 'react';
import {
  Bot,
  ExternalLink,
  RotateCcw,
  ShieldAlert,
  Star,
} from 'lucide-react';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { ErrorState } from '../../components/ErrorState';
import { ScreenHeader } from '../../components/ScreenHeader';
import { ListSkeleton } from '../../components/Skeleton';
import { Stepper } from '../../components/Stepper';
import {
  APP_VERSION,
  BOT_USERNAME,
  PLATFORM_FEE_PERCENT,
  SUPPORT_URL,
  TERMS_URL,
  USE_MOCK,
} from '../../config';
import { hapticImpact, openTelegramUrl } from '../../lib/telegram';
import { hasValidationErrors, validateBotSettings } from '../../lib/validation';
import * as api from '../../services/api';
import type { BotSettings, Group } from '../../types';

export interface AdminSettingsProps {
  refreshKey: number;
  onDataReset: () => void;
  onShowToast: (message: string, tone?: 'default' | 'success' | 'error') => void;
}

export function AdminSettings({
  refreshKey,
  onDataReset,
  onShowToast,
}: AdminSettingsProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [group, setGroup] = useState<Group | null>(null);
  const [settings, setSettings] = useState<BotSettings>({
    autoRemoveExpired: true,
    gracePeriodDays: 2,
    reminderDaysBefore: 3,
  });
  const [saving, setSaving] = useState(false);
  const [disconnectOpen, setDisconnectOpen] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [connecting, setConnecting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getSettings();
      setGroup(data.group);
      setSettings(data.settings);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load settings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const persistSettings = async (next: BotSettings) => {
    const errors = validateBotSettings(next);
    if (hasValidationErrors(errors)) {
      onShowToast(errors.gracePeriodDays || 'Invalid settings value', 'error');
      return;
    }
    setSettings(next);
    setSaving(true);
    try {
      await api.saveSettings(next);
      onShowToast('Automation settings saved', 'success');
    } catch {
      onShowToast('Could not save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDisconnect = async () => {
    setDisconnecting(true);
    try {
      await api.disconnectGroup();
      setGroup(null);
      setDisconnectOpen(false);
      onShowToast('Group disconnected', 'success');
    } catch {
      onShowToast('Could not disconnect group', 'error');
    } finally {
      setDisconnecting(false);
    }
  };

  const handleReconnect = async () => {
    setConnecting(true);
    try {
      const connected = await api.connectGroup();
      setGroup(connected);
      onShowToast('Group reconnected', 'success');
    } catch {
      onShowToast('Could not connect group', 'error');
    } finally {
      setConnecting(false);
    }
  };

  const handleResetDemo = () => {
    hapticImpact('medium');
    api.resetDemoData();
    onDataReset();
    onShowToast('Demo data reset to defaults', 'success');
  };

  return (
    <div className="pb-6">
      <ScreenHeader title="Settings" />

      <div className="px-4 py-4 space-y-5">
        {loading ? (
          <ListSkeleton rows={4} />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : (
          <>
            <section aria-label="Bot and group connection" className="space-y-2">
              <h2 className="text-[13px] font-semibold text-[var(--text-hint)] px-1">
                Bot &amp; group
              </h2>
              <Card className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-[14px]">
                  <span className="text-[var(--text-hint)] flex items-center gap-2">
                    <Bot className="w-4 h-4" aria-hidden="true" />
                    Bot username
                  </span>
                  <span className="font-medium text-[var(--text)]">
                    @{BOT_USERNAME}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[14px]">
                  <span className="text-[var(--text-hint)]">Connected group</span>
                  <span className="font-medium text-[var(--text)] truncate">
                    {group ? group.title : 'Not connected'}
                  </span>
                </div>
                {group ? (
                  <Button
                    variant="secondary"
                    fullWidth
                    onClick={() =>
                      openTelegramUrl(group.telegramLink, (msg) =>
                        onShowToast(msg, 'default')
                      )
                    }
                  >
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    Open in Telegram
                  </Button>
                ) : (
                  <Button fullWidth loading={connecting} onClick={handleReconnect}>
                    Connect demo group
                  </Button>
                )}
              </Card>
            </section>

            <section aria-label="Automation rules" className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-[13px] font-semibold text-[var(--text-hint)]">
                  Automation
                </h2>
                {saving && (
                  <span className="text-[12px] text-[var(--text-hint)]">Saving…</span>
                )}
              </div>
              <Card className="space-y-4">
                <label className="flex items-center justify-between gap-3 cursor-pointer min-h-[44px]">
                  <div>
                    <div className="text-[14px] font-semibold text-[var(--text)]">
                      Auto-remove expired members
                    </div>
                    <div className="text-[12px] text-[var(--text-hint)]">
                      Remove members when subscription &amp; grace period end
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.autoRemoveExpired}
                    onChange={(e) => {
                      hapticImpact('light');
                      persistSettings({
                        ...settings,
                        autoRemoveExpired: e.target.checked,
                      });
                    }}
                    className="w-5 h-5 accent-[var(--accent)] cursor-pointer shrink-0"
                  />
                </label>

                <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-3 flex-wrap">
                  <div>
                    <div className="text-[14px] font-semibold text-[var(--text)]">
                      Grace period
                    </div>
                    <div className="text-[12px] text-[var(--text-hint)]">
                      Extra days before removal (0–7)
                    </div>
                  </div>
                  <Stepper
                    label="grace period days"
                    value={settings.gracePeriodDays}
                    min={0}
                    max={7}
                    unitLabel={settings.gracePeriodDays === 1 ? 'day' : 'days'}
                    onChange={(days) =>
                      persistSettings({ ...settings, gracePeriodDays: days })
                    }
                  />
                </div>

                <div className="pt-3 border-t border-[var(--border)] space-y-2">
                  <div className="text-[14px] font-semibold text-[var(--text)]">
                    Reminder before expiry
                  </div>
                  <div className="flex items-center gap-2">
                    {([1, 3, 7] as const).map((day) => {
                      const active = settings.reminderDaysBefore === day;
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => {
                            hapticImpact('light');
                            persistSettings({ ...settings, reminderDaysBefore: day });
                          }}
                          className={`flex-1 min-h-[40px] rounded-[10px] text-[13px] font-medium border cursor-pointer transition-colors tabular-nums ${
                            active
                              ? 'bg-[var(--accent)] text-[var(--accent-text)] border-[var(--accent)]'
                              : 'bg-[var(--bg)] text-[var(--text)] border-[var(--border)]'
                          }`}
                        >
                          {day} {day === 1 ? 'day' : 'days'}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--border)] space-y-1.5">
                  <div className="text-[12px] font-medium text-[var(--text-hint)]">
                    Reminder message preview
                  </div>
                  <div className="rounded-[12px] bg-[var(--bg)] border border-[var(--border)] p-3 text-[13px] text-[var(--text)] leading-relaxed">
                    Your pass to{' '}
                    <span className="font-semibold">
                      {group?.title ?? 'this group'}
                    </span>{' '}
                    expires in {settings.reminderDaysBefore}{' '}
                    {settings.reminderDaysBefore === 1 ? 'day' : 'days'}. Tap below to
                    renew with Telegram Stars and keep your spot.
                  </div>
                </div>
              </Card>
            </section>

            <section aria-label="Payments information" className="space-y-2">
              <h2 className="text-[13px] font-semibold text-[var(--text-hint)] px-1">
                Payments
              </h2>
              <Card className="space-y-2">
                <div className="flex items-center gap-2 text-[15px] font-semibold text-[var(--text)]">
                  <Star className="w-4 h-4 text-[var(--warning)]" aria-hidden="true" />
                  <span>Telegram Stars (XTR)</span>
                </div>
                <p className="text-[13px] text-[var(--text-hint)] leading-relaxed">
                  Digital community subscriptions inside Telegram Mini Apps are paid in
                  Telegram Stars (XTR). Telegram processes payouts directly to your bot
                  balance.
                </p>
                <p className="text-[12px] font-medium text-[var(--text)] tabular-nums">
                  Platform service fee: {PLATFORM_FEE_PERCENT}% per transaction
                </p>
              </Card>
            </section>

            {group && (
              <section aria-label="Danger zone" className="space-y-2">
                <h2 className="text-[13px] font-semibold text-[var(--danger)] px-1">
                  Danger zone
                </h2>
                <Card>
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold text-[var(--text)] flex items-center gap-1.5">
                        <ShieldAlert
                          className="w-4 h-4 text-[var(--danger)] shrink-0"
                          aria-hidden="true"
                        />
                        <span>Disconnect group</span>
                      </div>
                      <p className="text-[12px] text-[var(--text-hint)] mt-0.5">
                        Stop automatic invites and member removals.
                      </p>
                    </div>
                    <Button
                      variant="destructive"
                      onClick={() => setDisconnectOpen(true)}
                      className="shrink-0"
                    >
                      Disconnect
                    </Button>
                  </div>
                </Card>
              </section>
            )}

            {USE_MOCK && (
              <section aria-label="Developer tools" className="space-y-2">
                <h2 className="text-[13px] font-semibold text-[var(--text-hint)] px-1">
                  Demo controls
                </h2>
                <Card className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-[var(--text)]">
                      Reset demo data
                    </div>
                    <p className="text-[12px] text-[var(--text-hint)]">
                      Restore seeded plans, members, and Stars metrics.
                    </p>
                  </div>
                  <Button variant="secondary" onClick={handleResetDemo}>
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    Reset
                  </Button>
                </Card>
              </section>
            )}

            <section aria-label="About" className="space-y-2">
              <h2 className="text-[13px] font-semibold text-[var(--text-hint)] px-1">
                About
              </h2>
              <Card className="divide-y divide-[var(--border)] py-1">
                <div className="py-3 flex items-center justify-between text-[14px]">
                  <span className="text-[var(--text-hint)]">Version</span>
                  <span className="tabular-nums text-[var(--text)]">{APP_VERSION}</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    openTelegramUrl(SUPPORT_URL, (msg) => onShowToast(msg, 'default'))
                  }
                  className="w-full min-h-[44px] py-2 flex items-center justify-between text-[14px] text-[var(--link)] cursor-pointer text-left"
                >
                  <span>Support</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openTelegramUrl(TERMS_URL, (msg) => onShowToast(msg, 'default'))
                  }
                  className="w-full min-h-[44px] py-2 flex items-center justify-between text-[14px] text-[var(--link)] cursor-pointer text-left"
                >
                  <span>Terms of Service</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </button>
              </Card>
            </section>
          </>
        )}
      </div>

      <ConfirmDialog
        open={disconnectOpen}
        title="Disconnect group?"
        body={`Disconnect "${group?.title ?? ''}" from GroupPass? New Stars checkouts and auto-removals will pause until you reconnect.`}
        confirmLabel="Disconnect"
        loading={disconnecting}
        onCancel={() => setDisconnectOpen(false)}
        onConfirm={handleDisconnect}
      />
    </div>
  );
}
