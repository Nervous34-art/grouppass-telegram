import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from './Button';
import { Card } from './Card';

export interface ErrorStateProps {
  message?: string;
  onRetry: () => void;
}

export function ErrorState({
  message = 'Something went wrong while loading data.',
  onRetry,
}: ErrorStateProps) {
  return (
    <Card className="text-center py-7 px-5">
      <div className="mx-auto w-11 h-11 rounded-full bg-[var(--danger-bg)] text-[var(--danger)] flex items-center justify-center">
        <AlertCircle className="w-5 h-5" aria-hidden="true" />
      </div>
      <h3 className="mt-3 text-[16px] font-semibold text-[var(--text)]">Unable to load</h3>
      <p className="mt-1 text-[14px] text-[var(--text-hint)]">{message}</p>
      <div className="mt-4">
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      </div>
    </Card>
  );
}
