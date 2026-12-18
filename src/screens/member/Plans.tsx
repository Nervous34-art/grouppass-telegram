import React, { useCallback, useEffect, useState } from 'react';
import { Layers, Star } from 'lucide-react';
import { BottomSheet } from '../../components/BottomSheet';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { PlanCard } from '../../components/PlanCard';
import { ScreenHeader } from '../../components/ScreenHeader';
import { ListSkeleton } from '../../components/Skeleton';
import { formatDuration, formatStars } from '../../lib/format';
import {
  getTelegramWebApp,
  hapticNotification,
  isRealTelegramEnvironment,
} from '../../lib/telegram';
import * as api from '../../services/api';
import type { Invoice, PaymentStatus, Plan } from '../../types';

export interface MemberPlansProps {
  refreshKey: number;
  onPaymentCompleted: (result: {
    status: Exclude<PaymentStatus, 'pending'>;
    planId: string;
    planName: string;
    amountStars: number;
    expiresAt?: string;
  }) => void;
  onShowToast: (message: string, tone?: 'default' | 'success' | 'error') => void;
}

export function MemberPlans({
  refreshKey,
  onPaymentCompleted,
  onShowToast,
}: MemberPlansProps) {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [currentPlanId, setCurrentPlanId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [payingPlanId, setPayingPlanId] = useState<string | null>(null);
  const [previewInvoice, setPreviewInvoice] = useState<{
    invoice: Invoice;
    plan: Plan;
  } | null>(null);
  const [processingSheet, setProcessingSheet] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [allPlans, passData] = await Promise.all([
        api.getPlans(),
        api.getMemberPassData(),
      ]);
      setPlans(allPlans.filter((p) => p.status === 'active'));
      setCurrentPlanId(passData.subscription?.planId ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load plans.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const handleInvoiceResult = async (
    plan: Plan,
    status: PaymentStatus
  ) => {
    if (status === 'paid') {
      try {
        const res = await api.completeMemberPayment(plan.id);
        hapticNotification('success');
        onPaymentCompleted({
          status: 'paid',
          planId: plan.id,
          planName: plan.name,
          amountStars: plan.priceStars,
          expiresAt: res.expiresAt,
        });
      } catch {
        hapticNotification('error');
        onShowToast('Payment confirmation failed', 'error');
      }
      return;
    }

    if (status === 'cancelled') {
      onShowToast('No charge made', 'default');
      onPaymentCompleted({
        status: 'cancelled',
        planId: plan.id,
        planName: plan.name,
        amountStars: plan.priceStars,
      });
      return;
    }

    if (status === 'failed') {
      hapticNotification('error');
      onShowToast('Payment failed', 'error');
      onPaymentCompleted({
        status: 'failed',
        planId: plan.id,
        planName: plan.name,
        amountStars: plan.priceStars,
      });
      return;
    }

    if (status === 'pending') {
      onShowToast('Payment is pending confirmation…', 'default');
    }
  };

  const handleStartPayment = async (plan: Plan) => {
    setPayingPlanId(plan.id);
    try {
      const invoice = await api.createInvoice(plan.id);
      const wa = getTelegramWebApp();

      if (isRealTelegramEnvironment() && typeof wa.openInvoice === 'function') {
        wa.openInvoice(invoice.invoiceLink, (status) => {
          setPayingPlanId(null);
          handleInvoiceResult(plan, status);
        });
      } else {
        setPreviewInvoice({ invoice, plan });
        setPayingPlanId(null);
      }
    } catch {
      hapticNotification('error');
      onShowToast('Could not start Stars checkout', 'error');
      setPayingPlanId(null);
    }
  };

  const triggerPreviewStatus = async (status: Exclude<PaymentStatus, 'pending'>) => {
    if (!previewInvoice) return;
    const { plan } = previewInvoice;
    setProcessingSheet(true);
    try {
      await handleInvoiceResult(plan, status);
      setPreviewInvoice(null);
    } finally {
      setProcessingSheet(false);
    }
  };

  return (
    <div className="pb-6">
      <ScreenHeader
        title="Plans"
        subtitle="Pay securely with Telegram Stars"
      />

      <div className="px-4 py-4 space-y-3">
        {loading ? (
          <ListSkeleton rows={2} />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : plans.length === 0 ? (
          <EmptyState
            icon={<Layers className="w-6 h-6" aria-hidden="true" />}
            title="No plans available"
            description="The group admin has not published any active subscription plans yet."
          />
        ) : (
          plans.map((plan) => (
            <PlanCard
              key={plan.id}
              mode="member"
              plan={plan}
              isCurrentPlan={plan.id === currentPlanId}
              loading={payingPlanId === plan.id}
              onPay={handleStartPayment}
            />
          ))
        )}
      </div>

      <BottomSheet
        open={Boolean(previewInvoice)}
        onClose={() => !processingSheet && triggerPreviewStatus('cancelled')}
        title="Simulated Stars payment"
        footer={
          previewInvoice && (
            <div className="space-y-2">
              <Button
                fullWidth
                size="lg"
                loading={processingSheet}
                onClick={() => triggerPreviewStatus('paid')}
              >
                <Star className="w-4 h-4" aria-hidden="true" />
                Pay {formatStars(previewInvoice.plan.priceStars)}
              </Button>
              <Button
                variant="secondary"
                fullWidth
                disabled={processingSheet}
                onClick={() => triggerPreviewStatus('cancelled')}
              >
                Cancel
              </Button>
              <Button
                variant="ghost"
                fullWidth
                disabled={processingSheet}
                onClick={() => triggerPreviewStatus('failed')}
              >
                Simulate payment failure
              </Button>
            </div>
          )
        }
      >
        {previewInvoice && (
          <div className="space-y-3">
            <p className="text-[14px] text-[var(--text-hint)]">
              Preview mode simulates Telegram&apos;s native Stars checkout sheet without
              charging your account.
            </p>
            <div className="rounded-[14px] bg-[var(--bg-secondary)] border border-[var(--border)] p-4 space-y-2 text-[14px]">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-hint)]">Plan</span>
                <span className="font-semibold text-[var(--text)]">
                  {previewInvoice.plan.name}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-hint)]">Duration</span>
                <span className="text-[var(--text)]">
                  {formatDuration(previewInvoice.plan.durationDays)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]">
                <span className="text-[var(--text-hint)]">Total</span>
                <span className="text-[17px] font-semibold text-[var(--text)] tabular-nums">
                  {formatStars(previewInvoice.plan.priceStars)}
                </span>
              </div>
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
