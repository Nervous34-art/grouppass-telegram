import React from 'react';
import { ChevronLeft } from 'lucide-react';
import { hapticImpact } from '../lib/telegram';

export interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
}

export function ScreenHeader({
  title,
  subtitle,
  onBack,
  rightSlot,
}: ScreenHeaderProps) {
  return (
    <header
      className="sticky top-0 z-30 bg-[var(--bg)]/95 backdrop-blur-md border-b border-[var(--border)] px-4"
      style={{
        paddingTop: 'max(8px, var(--content-safe-top))',
      }}
    >
      <div className="min-h-[48px] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={() => {
                hapticImpact('light');
                onBack();
              }}
              aria-label="Go back"
              className="min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center rounded-full text-[var(--link)] hover:bg-[var(--bg-secondary)] cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-6 h-6" aria-hidden="true" />
            </button>
          )}
          <div className="min-w-0">
            <h1 className="text-[20px] font-semibold tracking-tight text-[var(--text)] truncate leading-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[12px] text-[var(--text-hint)] truncate">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
    </header>
  );
}
