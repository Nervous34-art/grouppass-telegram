import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ErrorState } from '../../components/ErrorState';
import { ScreenHeader } from '../../components/ScreenHeader';
import { ListSkeleton } from '../../components/Skeleton';
import { Stepper } from '../../components/Stepper';
import { formatStars } from '../../lib/format';
import { hapticImpact, hapticNotification, setClosingConfirmation } from '../../lib/telegram';
import {
  hasValidationErrors,
  type PlanValidationErrors,
  validatePlanInput,
} from '../../lib/validation';
import * as api from '../../services/api';

const PRICE_PRESETS = [25, 50, 100, 250, 500];
const DURATION_PRESETS = [
  { label: '1 week', days: 7 },
  { label: '1 month', days: 30 },
  { label: '3 months', days: 90 },
  { label: '6 months', days: 180 },
  { label: '1 year', days: 365 },
];

export interface PlanEditorProps {
  planId?: string;
  onCancel: () => void;
  onSaved: (message: string) => void;
}

export function PlanEditor({ planId, onCancel, onSaved }: PlanEditorProps) {
  const isEditing = Boolean(planId);
  const [loading, setLoading] = useState(isEditing);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [priceStars, setPriceStars] = useState(50);
  const [durationDays, setDurationDays] = useState(30);
  const [isCustomDuration, setIsCustomDuration] = useState(false);
  const [perks, setPerks] = useState<string[]>(['Full access to private group']);
  const [isRecurring, setIsRecurring] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [initialSnapshot, setInitialSnapshot] = useState('');

  const currentSnapshot = useMemo(
    () => JSON.stringify({ name, priceStars, durationDays, perks, isRecurring }),
    [name, priceStars, durationDays, perks, isRecurring]
  );

  const isDirty = useMemo(() => {
    if (!initialSnapshot) {
      return name.trim().length > 0 || priceStars !== 50 || durationDays !== 30;
    }
    return currentSnapshot !== initialSnapshot;
  }, [currentSnapshot, initialSnapshot, name, priceStars, durationDays]);

  useEffect(() => {
    setClosingConfirmation(isDirty);
    return () => setClosingConfirmation(false);
  }, [isDirty]);

  const loadExisting = async () => {
    if (!planId) {
      setInitialSnapshot(
        JSON.stringify({
          name: '',
          priceStars: 50,
          durationDays: 30,
          perks: ['Full access to private group'],
          isRecurring: true,
        })
      );
      return;
    }
    setLoading(true);
    setLoadError(null);
    try {
      const all = await api.getPlans();
      const found = all.find((p) => p.id === planId);
      if (!found) {
        setLoadError('Plan not found.');
        return;
      }
      setName(found.name);
      setPriceStars(found.priceStars);
      setDurationDays(found.durationDays);
      setIsCustomDuration(!DURATION_PRESETS.some((d) => d.days === found.durationDays));
      setPerks(found.perks.length > 0 ? found.perks : ['Full access to private group']);
      setIsRecurring(found.isRecurring);
      setInitialSnapshot(
        JSON.stringify({
          name: found.name,
          priceStars: found.priceStars,
          durationDays: found.durationDays,
          perks: found.perks.length > 0 ? found.perks : ['Full access to private group'],
          isRecurring: found.isRecurring,
        })
      );
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load plan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExisting();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planId]);

  const errors: PlanValidationErrors = useMemo(() => {
    if (!submitted) return {};
    return validatePlanInput({
      id: planId,
      name,
      priceStars,
      durationDays,
      perks,
      isRecurring,
    });
  }, [submitted, planId, name, priceStars, durationDays, perks, isRecurring]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const validation = validatePlanInput({
      id: planId,
      name,
      priceStars,
      durationDays,
      perks,
      isRecurring,
    });

    if (hasValidationErrors(validation)) {
      hapticNotification('error');
      return;
    }

    setSaving(true);
    try {
      await api.savePlan({
        id: planId,
        name,
        priceStars,
        durationDays,
        perks,
        isRecurring,
      });
      setClosingConfirmation(false);
      hapticNotification('success');
      onSaved(isEditing ? `Updated "${name.trim()}"` : `Created "${name.trim()}"`);
    } catch {
      hapticNotification('error');
    } finally {
      setSaving(false);
    }
  };

  const addPerk = () => {
    if (perks.length >= 8) return;
    hapticImpact('light');
    setPerks((prev) => [...prev, '']);
  };

  const updatePerk = (index: number, value: string) => {
    setPerks((prev) => prev.map((item, idx) => (idx === index ? value : item)));
  };

  const removePerk = (index: number) => {
    hapticImpact('light');
    setPerks((prev) => prev.filter((_, idx) => idx !== index));
  };

  return (
    <div className="pb-10">
      <ScreenHeader
        title={isEditing ? 'Edit plan' : 'New plan'}
        onBack={onCancel}
      />

      <div className="px-4 py-4">
        {loading ? (
          <ListSkeleton rows={3} />
        ) : loadError ? (
          <ErrorState message={loadError} onRetry={loadExisting} />
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Card className="space-y-3">
              <div>
                <label
                  htmlFor="plan-name-input"
                  className="block text-[13px] font-semibold text-[var(--text)] mb-1.5"
                >
                  Plan name
                </label>
                <input
                  id="plan-name-input"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Monthly Insider"
                  maxLength={48}
                  aria-invalid={Boolean(errors.name)}
                  className="w-full min-h-[44px] px-3.5 rounded-[12px] bg-[var(--bg)] border border-[var(--border)] text-[15px] text-[var(--text)] placeholder:text-[var(--text-hint)]"
                />
                {errors.name && (
                  <p role="alert" className="mt-1.5 text-[12px] text-[var(--danger)]">
                    {errors.name}
                  </p>
                )}
              </div>
            </Card>

            <Card className="space-y-3">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <span className="block text-[13px] font-semibold text-[var(--text)]">
                    Price in Stars
                  </span>
                  <span className="text-[12px] text-[var(--text-hint)]">
                    Charged in Telegram Stars (XTR)
                  </span>
                </div>
                <Stepper
                  label="plan price"
                  value={priceStars}
                  min={1}
                  max={100000}
                  step={5}
                  unitLabel="⭐"
                  onChange={setPriceStars}
                />
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {PRICE_PRESETS.map((preset) => {
                  const active = priceStars === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        hapticImpact('light');
                        setPriceStars(preset);
                      }}
                      className={`min-h-[38px] px-3 rounded-full text-[13px] font-medium tabular-nums cursor-pointer border transition-colors ${
                        active
                          ? 'bg-[var(--accent)] text-[var(--accent-text)] border-[var(--accent)]'
                          : 'bg-[var(--bg)] text-[var(--text)] border-[var(--border)]'
                      }`}
                    >
                      {formatStars(preset)}
                    </button>
                  );
                })}
              </div>

              {errors.priceStars && (
                <p role="alert" className="text-[12px] text-[var(--danger)]">
                  {errors.priceStars}
                </p>
              )}
            </Card>

            <Card className="space-y-3">
              <span className="block text-[13px] font-semibold text-[var(--text)]">
                Duration
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                {DURATION_PRESETS.map((preset) => {
                  const active = !isCustomDuration && durationDays === preset.days;
                  return (
                    <button
                      key={preset.days}
                      type="button"
                      onClick={() => {
                        hapticImpact('light');
                        setIsCustomDuration(false);
                        setDurationDays(preset.days);
                      }}
                      className={`min-h-[38px] px-3 rounded-full text-[13px] font-medium cursor-pointer border transition-colors ${
                        active
                          ? 'bg-[var(--accent)] text-[var(--accent-text)] border-[var(--accent)]'
                          : 'bg-[var(--bg)] text-[var(--text)] border-[var(--border)]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    hapticImpact('light');
                    setIsCustomDuration(true);
                  }}
                  className={`min-h-[38px] px-3 rounded-full text-[13px] font-medium cursor-pointer border transition-colors ${
                    isCustomDuration
                      ? 'bg-[var(--accent)] text-[var(--accent-text)] border-[var(--accent)]'
                      : 'bg-[var(--bg)] text-[var(--text)] border-[var(--border)]'
                  }`}
                >
                  Custom
                </button>
              </div>

              {isCustomDuration && (
                <div className="pt-1">
                  <label
                    htmlFor="custom-duration-days"
                    className="block text-[12px] text-[var(--text-hint)] mb-1"
                  >
                    Number of days
                  </label>
                  <input
                    id="custom-duration-days"
                    type="number"
                    min={1}
                    max={1095}
                    value={durationDays || ''}
                    onChange={(e) => setDurationDays(parseInt(e.target.value, 10) || 0)}
                    className="w-full min-h-[44px] px-3.5 rounded-[12px] bg-[var(--bg)] border border-[var(--border)] text-[15px] text-[var(--text)] tabular-nums"
                  />
                </div>
              )}

              {errors.durationDays && (
                <p role="alert" className="text-[12px] text-[var(--danger)]">
                  {errors.durationDays}
                </p>
              )}
            </Card>

            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="block text-[13px] font-semibold text-[var(--text)]">
                    Perks included
                  </span>
                  <span className="text-[12px] text-[var(--text-hint)] tabular-nums">
                    {perks.length} / 8 perks
                  </span>
                </div>
                {perks.length < 8 && (
                  <Button variant="ghost" onClick={addPerk} className="px-2">
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    Add perk
                  </Button>
                )}
              </div>

              <div className="space-y-2">
                {perks.map((perk, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      aria-label={`Perk ${idx + 1}`}
                      value={perk}
                      onChange={(e) => updatePerk(idx, e.target.value)}
                      placeholder="Describe a member benefit"
                      className="flex-1 min-w-0 min-h-[44px] px-3.5 rounded-[12px] bg-[var(--bg)] border border-[var(--border)] text-[14px] text-[var(--text)] placeholder:text-[var(--text-hint)]"
                    />
                    <button
                      type="button"
                      onClick={() => removePerk(idx)}
                      aria-label={`Remove perk ${idx + 1}`}
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-[12px] text-[var(--text-hint)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger)] cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>

              {errors.perks && (
                <p role="alert" className="text-[12px] text-[var(--danger)]">
                  {errors.perks}
                </p>
              )}
            </Card>

            <Card>
              <label className="flex items-center justify-between gap-3 cursor-pointer min-h-[44px]">
                <div>
                  <span className="block text-[14px] font-semibold text-[var(--text)]">
                    Recurring billing
                  </span>
                  <span className="text-[12px] text-[var(--text-hint)]">
                    {isRecurring
                      ? 'Auto-renew enabled via Telegram Stars'
                      : 'One-time pass; member renews manually'}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={isRecurring}
                  onChange={(e) => {
                    hapticImpact('light');
                    setIsRecurring(e.target.checked);
                  }}
                  className="w-5 h-5 accent-[var(--accent)] cursor-pointer shrink-0"
                />
              </label>
            </Card>

            <div className="pt-2 space-y-2.5">
              <Button type="submit" fullWidth size="lg" loading={saving}>
                {isEditing ? 'Save changes' : 'Create plan'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                fullWidth
                size="lg"
                disabled={saving}
                onClick={onCancel}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
