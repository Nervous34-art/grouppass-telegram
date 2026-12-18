import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { hapticImpact } from '../lib/telegram';

export interface StepperProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  unitLabel?: string;
  label: string;
  onChange: (nextValue: number) => void;
}

export function Stepper({
  value,
  min = 0,
  max = 99999,
  step = 1,
  unitLabel,
  label,
  onChange,
}: StepperProps) {
  const decrement = () => {
    const next = Math.max(min, value - step);
    if (next !== value) {
      hapticImpact('light');
      onChange(next);
    }
  };

  const increment = () => {
    const next = Math.min(max, value + step);
    if (next !== value) {
      hapticImpact('light');
      onChange(next);
    }
  };

  return (
    <div className="inline-flex items-center gap-1 rounded-[12px] bg-[var(--bg)] border border-[var(--border)] p-1">
      <button
        type="button"
        onClick={decrement}
        disabled={value <= min}
        aria-label={`Decrease ${label}`}
        className="w-11 h-11 rounded-[10px] flex items-center justify-center text-[var(--text)] hover:bg-[var(--bg-secondary)] disabled:opacity-35 disabled:pointer-events-none cursor-pointer transition-colors"
      >
        <Minus className="w-4 h-4" aria-hidden="true" />
      </button>
      <div className="min-w-[68px] px-2 text-center text-[15px] font-semibold tabular-nums text-[var(--text)]">
        {value}
        {unitLabel ? ` ${unitLabel}` : ''}
      </div>
      <button
        type="button"
        onClick={increment}
        disabled={value >= max}
        aria-label={`Increase ${label}`}
        className="w-11 h-11 rounded-[10px] flex items-center justify-center text-[var(--text)] hover:bg-[var(--bg-secondary)] disabled:opacity-35 disabled:pointer-events-none cursor-pointer transition-colors"
      >
        <Plus className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
