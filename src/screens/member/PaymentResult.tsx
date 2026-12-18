import React from 'react';
import { AlertCircle, CheckCircle2, ExternalLink, XCircle } from 'lucide-react';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ScreenHeader } from '../../components/ScreenHeader';
import { formatFullDate, formatStars } from '../../lib/format';
import { openTelegramUrl } from '../../lib/telegram';
import type { PaymentStatus } from '../../types';

export interface PaymentResultProps {
  status: Exclude<PaymentStatus, 'pending'>;
  planName: string;
  amountStars: number;
  expiresAt?: string;
  groupLink?: string;
  onDone: () => void;
  onBackToPlans: () => void;
  onShowToast: (message: string, tone?: 'default' | 'success' | 'error') => void;
}

export function PaymentResult({
  status,
  planName,
  amountStars,
  expiresAt,
  groupLink = 'https://t.me/founders_club',
  onDone,
  onBackToPlans,
  onShowToast,
}: PaymentResultProps) {
  return (
    <div>
      <ScreenHeader
        title="Payment"
        onBack={status === 'paid' ? onDone : onBackToPlans}
      />

      <div className="px-4 py-8">
        <Card className="text-center py-8 px-5 space-y-4">
          {status === 'paid' && (
            <>
              <div className="mx-auto w-14 h-14 rounded-full bg-[var(--success-bg)] text-[var(--success)] flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-[24px] font-semibold text-[var(--text)]">
                  You&apos;re in!
                </h2>
                <p className="mt-1.5 text-[15px] text-[var(--text-hint)]">
                  <span className="font-medium text-[var(--text)]">{planName}</span>{' '}
                  is active ({formatStars(amountStars)}).
                </p>
                {expiresAt && (
                  <p className="mt-1 text-[13px] text-[var(--text-hint)] tabular-nums">
                    Access valid until {formatFullDate(expiresAt)}
                  </p>
                )}
              </div>
              <div className="pt-2 space-y-2.5">
                <Button
                  fullWidth
                  size="lg"
                  onClick={() =>
                    openTelegramUrl(groupLink, (msg) =>
                      onShowToast(msg, 'default')
                    )
                  }
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  Open group
                </Button>
                <Button variant="secondary" fullWidth size="lg" onClick={onDone}>
                  Done
                </Button>
              </div>
            </>
          )}

          {status === 'cancelled' && (
            <>
              <div className="mx-auto w-14 h-14 rounded-full bg-[var(--neutral-badge-bg)] text-[var(--neutral-badge)] flex items-center justify-center">
                <XCircle className="w-8 h-8" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-[22px] font-semibold text-[var(--text)]">
                  Payment cancelled
                </h2>
                <p className="mt-1.5 text-[15px] text-[var(--text-hint)]">
                  No charge was made to your Telegram Stars balance.
                </p>
              </div>
              <div className="pt-2">
                <Button fullWidth size="lg" onClick={onBackToPlans}>
                  Back to plans
                </Button>
              </div>
            </>
          )}

          {status === 'failed' && (
            <>
              <div className="mx-auto w-14 h-14 rounded-full bg-[var(--danger-bg)] text-[var(--danger)] flex items-center justify-center">
                <AlertCircle className="w-8 h-8" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-[22px] font-semibold text-[var(--text)]">
                  Payment failed
                </h2>
                <p className="mt-1.5 text-[15px] text-[var(--text-hint)]">
                  We couldn&apos;t complete your {formatStars(amountStars)} checkout.
                  Please try again.
                </p>
              </div>
              <div className="pt-2">
                <Button fullWidth size="lg" onClick={onBackToPlans}>
                  Try again
                </Button>
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
