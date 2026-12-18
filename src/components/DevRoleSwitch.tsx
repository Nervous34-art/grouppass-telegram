import React, { useState } from 'react';
import { Moon, Sun, X } from 'lucide-react';
import { hapticImpact } from '../lib/telegram';
import type { ColorScheme } from '../theme/useTelegramTheme';
import type { Role } from '../types';

export interface DevRoleSwitchProps {
  role: Role;
  onChangeRole: (role: Role) => void;
  colorScheme: ColorScheme;
  onToggleTheme: () => void;
}

export function DevRoleSwitch({
  role,
  onChangeRole,
  colorScheme,
  onToggleTheme,
}: DevRoleSwitchProps) {
  const [bannerDismissed, setBannerDismissed] = useState(false);

  return (
    <div className="bg-[var(--bg-secondary)] border-b border-[var(--border)] px-3 py-1">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        {!bannerDismissed ? (
          <div className="flex items-center gap-1.5 text-[12px] text-[var(--text-hint)]">
            <span className="font-medium text-[var(--text)]">Preview mode</span>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Dismiss preview banner"
              className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-[var(--bg)] text-[var(--text-hint)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <span className="text-[12px] text-[var(--text-hint)]">Role</span>
        )}

        <div className="flex items-center gap-1.5 ml-auto">
          <div
            role="group"
            aria-label="Preview role switcher"
            className="inline-flex items-center rounded-[10px] bg-[var(--bg)] border border-[var(--border)] p-0.5"
          >
            <button
              type="button"
              aria-pressed={role === 'admin'}
              onClick={() => {
                hapticImpact('light');
                onChangeRole('admin');
              }}
              className={`min-h-[32px] px-2.5 rounded-[8px] text-[12px] font-medium cursor-pointer transition-colors ${
                role === 'admin'
                  ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                  : 'text-[var(--text-hint)] hover:text-[var(--text)]'
              }`}
            >
              Admin
            </button>
            <button
              type="button"
              aria-pressed={role === 'member'}
              onClick={() => {
                hapticImpact('light');
                onChangeRole('member');
              }}
              className={`min-h-[32px] px-2.5 rounded-[8px] text-[12px] font-medium cursor-pointer transition-colors ${
                role === 'member'
                  ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                  : 'text-[var(--text-hint)] hover:text-[var(--text)]'
              }`}
            >
              Member
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              hapticImpact('light');
              onToggleTheme();
            }}
            aria-label={
              colorScheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            className="min-w-[36px] min-h-[34px] flex items-center justify-center rounded-[10px] bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] hover:brightness-95 cursor-pointer"
          >
            {colorScheme === 'dark' ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
