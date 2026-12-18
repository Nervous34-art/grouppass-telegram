import React from 'react';
import { Button } from './Button';
import { Card } from './Card';

export interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <Card className="text-center py-8 px-5">
      <div className="mx-auto w-12 h-12 rounded-full bg-[var(--bg)] border border-[var(--border)] flex items-center justify-center text-[var(--text-hint)]">
        {icon}
      </div>
      <h3 className="mt-3 text-[17px] font-semibold text-[var(--text)]">{title}</h3>
      <p className="mt-1 text-[14px] text-[var(--text-hint)] max-w-[300px] mx-auto">
        {description}
      </p>
      {actionLabel && onAction && (
        <div className="mt-4">
          <Button onClick={onAction}>{actionLabel}</Button>
        </div>
      )}
    </Card>
  );
}
