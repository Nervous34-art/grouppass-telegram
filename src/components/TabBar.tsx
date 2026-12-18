import React from 'react';
import { Home, Layers, Settings, ShieldCheck, Users } from 'lucide-react';
import { hapticImpact } from '../lib/telegram';
import type { AdminTab, MemberTab, Role } from '../types';

export interface TabBarProps {
  role: Role;
  activeTab: AdminTab | MemberTab;
  onSelectAdminTab: (tab: AdminTab) => void;
  onSelectMemberTab: (tab: MemberTab) => void;
}

const ADMIN_TABS: {
  id: AdminTab;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'plans', label: 'Plans', Icon: Layers },
  { id: 'members', label: 'Members', Icon: Users },
  { id: 'settings', label: 'Settings', Icon: Settings },
];

const MEMBER_TABS: {
  id: MemberTab;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'pass', label: 'My Pass', Icon: ShieldCheck },
  { id: 'plans', label: 'Plans', Icon: Layers },
];

export function TabBar({
  role,
  activeTab,
  onSelectAdminTab,
  onSelectMemberTab,
}: TabBarProps) {
  const items = role === 'admin' ? ADMIN_TABS : MEMBER_TABS;

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-0 right-0 z-30 flex justify-center pointer-events-none"
    >
      <div
        className="pointer-events-auto w-full max-w-[480px] bg-[var(--bg)]/95 backdrop-blur-md border-t border-[var(--border)] px-2"
        style={{
          paddingBottom: 'max(6px, var(--safe-bottom))',
        }}
      >
        <div
          className={`grid ${
            role === 'admin' ? 'grid-cols-4' : 'grid-cols-2'
          } items-center`}
        >
          {items.map((item) => {
            const Icon = item.Icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  hapticImpact('light');
                  if (role === 'admin') {
                    onSelectAdminTab(item.id as AdminTab);
                  } else {
                    onSelectMemberTab(item.id as MemberTab);
                  }
                }}
                className={`min-h-[52px] flex flex-col items-center justify-center gap-0.5 rounded-[10px] py-1.5 transition-colors cursor-pointer ${
                  active
                    ? 'text-[var(--accent)]'
                    : 'text-[var(--text-hint)] hover:text-[var(--text)]'
                }`}
              >
                <Icon className="w-[21px] h-[21px]" aria-hidden="true" />
                <span className="text-[11px] font-medium leading-none whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
