import React from 'react';
import { hapticImpact } from '../lib/telegram';
import { Card } from './Card';

export interface StatCardProps {
  label: string;
  value: string | number;
  sublabel: string;
  onClick?: () => void;
}

export function StatCard({ label, value, sublabel, onClick }: StatCardProps) {
  if (onClick) {
    return (
      <button
        type="button"
        onClick={() => {
          hapticImpact('light');
          onClick();
        }}
        className="text-left w-full rounded-[16px] bg-[var(--bg-secondary)] border border-[var(--border)] p-4 transition-transform duration-150 ease-out active:scale-[0.98] hover:brightness-[0.98] cursor-pointer min-w-0"
      >
        <div className="text-[12px] font-medium text-[var(--text-hint)] truncate">{label}</div>
        <div className="mt-1 text-[22px] font-semibold tracking-tight text-[var(--text)] tabular-nums truncate">
          {value}
        </div>
        <div className="mt-0.5 text-[12px] text-[var(--text-hint)] truncate">{sublabel}</div>
      </button>
    );
  }

  return (
    <Card className="min-w-0">
      <div className="text-[12px] font-medium text-[var(--text-hint)] truncate">{label}</div>
      <div className="mt-1 text-[22px] font-semibold tracking-tight text-[var(--text)] tabular-nums truncate">
        {value}
      </div>
      <div className="mt-0.5 text-[12px] text-[var(--text-hint)] truncate">{sublabel}</div>
    </Card>
  );
}
