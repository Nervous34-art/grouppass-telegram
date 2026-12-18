import React from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

export interface ToastItem {
  id: number;
  message: string;
  tone?: 'default' | 'success' | 'error';
}

export function Toast({ toast }: { toast: ToastItem | null }) {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed left-0 right-0 z-40 flex justify-center pointer-events-none px-4"
      style={{
        bottom: 'calc(76px + var(--safe-bottom))',
      }}
    >
      {toast && (
        <div
          key={toast.id}
          className="pointer-events-auto max-w-[440px] w-auto inline-flex items-center gap-2 rounded-[14px] px-4 py-2.5 text-[14px] font-medium shadow-lg bg-[var(--text)] text-[var(--bg)] animate-toast-in"
        >
          {toast.tone === 'success' && (
            <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" aria-hidden="true" />
          )}
          {toast.tone === 'error' && (
            <AlertCircle className="w-4 h-4 text-[var(--danger)] shrink-0" aria-hidden="true" />
          )}
          {(!toast.tone || toast.tone === 'default') && (
            <Info className="w-4 h-4 opacity-80 shrink-0" aria-hidden="true" />
          )}
          <span className="leading-snug">{toast.message}</span>
        </div>
      )}
    </div>
  );
}
