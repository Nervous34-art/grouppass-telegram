import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DevRoleSwitch } from './components/DevRoleSwitch';
import { TabBar } from './components/TabBar';
import { Toast, type ToastItem } from './components/Toast';
import {
  getRootScreenForAdminTab,
  getRootScreenForMemberTab,
  getRootScreenForRole,
  isRootScreen,
  popScreen,
  pushScreen,
  resetToTab,
} from './lib/navStack';
import {
  detectInitialRole,
  getTelegramUser,
  initTelegramApp,
  syncTelegramBackButton,
} from './lib/telegram';
import { ActivityList } from './screens/admin/ActivityList';
import { AdminDashboard } from './screens/admin/Dashboard';
import { AdminMembers } from './screens/admin/Members';
import { PlanEditor } from './screens/admin/PlanEditor';
import { AdminPlans } from './screens/admin/Plans';
import { AdminSettings } from './screens/admin/Settings';
import { MemberMyPass } from './screens/member/MyPass';
import { PaymentResult } from './screens/member/PaymentResult';
import { MemberPlans } from './screens/member/Plans';
import { useTelegramTheme } from './theme/useTelegramTheme';
import type { AdminTab, MemberTab, NavScreen, Role } from './types';

export default function App() {
  const [{ isPreviewMode }] = useState(() => initTelegramApp());
  const [profile] = useState(() => getTelegramUser());
  const [role, setRole] = useState<Role>(() => detectInitialRole());
  const [navStack, setNavStack] = useState<NavScreen[]>(() => [
    getRootScreenForRole(detectInitialRole()),
  ]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [toast, setToast] = useState<ToastItem | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const { colorScheme, togglePreviewTheme } = useTelegramTheme();

  const currentScreen = navStack[navStack.length - 1];
  const showTabBar = isRootScreen(currentScreen);

  const showToast = useCallback(
    (message: string, tone: 'default' | 'success' | 'error' = 'default') => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ id: Date.now(), message, tone });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 2500);
    },
    []
  );

  const handleBack = useCallback(() => {
    setNavStack((prev) => popScreen(prev));
  }, []);

  useEffect(() => {
    const canGoBack = !isRootScreen(currentScreen) && navStack.length > 1;
    return syncTelegramBackButton(canGoBack, handleBack);
  }, [currentScreen, navStack.length, handleBack]);

  const handleRoleChange = (nextRole: Role) => {
    setRole(nextRole);
    setNavStack([getRootScreenForRole(nextRole)]);
  };

  const handleSelectAdminTab = (tab: AdminTab) => {
    setNavStack(resetToTab(getRootScreenForAdminTab(tab)));
  };

  const handleSelectMemberTab = (tab: MemberTab) => {
    setNavStack(resetToTab(getRootScreenForMemberTab(tab)));
  };

  const bumpRefresh = () => setRefreshKey((k) => k + 1);

  return (
    <div className="min-h-[var(--viewport-height)] bg-[var(--bg)] text-[var(--text)] flex justify-center">
      <div className="w-full max-w-[480px] min-h-[var(--viewport-height)] flex flex-col bg-[var(--bg)] md:border-x md:border-[var(--border)] relative">
        {isPreviewMode && (
          <DevRoleSwitch
            role={role}
            onChangeRole={handleRoleChange}
            colorScheme={colorScheme}
            onToggleTheme={togglePreviewTheme}
          />
        )}

        <main
          className="flex-1"
          style={{
            paddingBottom: showTabBar
              ? 'calc(72px + var(--safe-bottom))'
              : 'max(16px, var(--safe-bottom))',
          }}
        >
          {currentScreen.role === 'admin' && currentScreen.screen === 'dashboard' && (
            <AdminDashboard
              profile={profile}
              refreshKey={refreshKey}
              onCreatePlan={() =>
                setNavStack((prev) =>
                  pushScreen(prev, {
                    role: 'admin',
                    tab: 'plans',
                    screen: 'plan-editor',
                  })
                )
              }
              onViewMembers={(initialFilter = 'all') =>
                setNavStack(
                  resetToTab({
                    role: 'admin',
                    tab: 'members',
                    screen: 'members',
                    initialFilter,
                  })
                )
              }
              onManageGroup={() => handleSelectAdminTab('settings')}
              onViewAllActivity={() =>
                setNavStack((prev) =>
                  pushScreen(prev, {
                    role: 'admin',
                    tab: 'home',
                    screen: 'activity',
                  })
                )
              }
              onShowToast={showToast}
            />
          )}

          {currentScreen.role === 'admin' && currentScreen.screen === 'plans' && (
            <AdminPlans
              refreshKey={refreshKey}
              onCreatePlan={() =>
                setNavStack((prev) =>
                  pushScreen(prev, {
                    role: 'admin',
                    tab: 'plans',
                    screen: 'plan-editor',
                  })
                )
              }
              onEditPlan={(planId) =>
                setNavStack((prev) =>
                  pushScreen(prev, {
                    role: 'admin',
                    tab: 'plans',
                    screen: 'plan-editor',
                    planId,
                  })
                )
              }
              onShowToast={showToast}
            />
          )}

          {currentScreen.role === 'admin' && currentScreen.screen === 'plan-editor' && (
            <PlanEditor
              planId={currentScreen.planId}
              onCancel={handleBack}
              onSaved={(msg) => {
                bumpRefresh();
                showToast(msg, 'success');
                setNavStack(resetToTab(getRootScreenForAdminTab('plans')));
              }}
            />
          )}

          {currentScreen.role === 'admin' && currentScreen.screen === 'members' && (
            <AdminMembers
              initialFilter={currentScreen.initialFilter}
              refreshKey={refreshKey}
              onShowToast={showToast}
            />
          )}

          {currentScreen.role === 'admin' && currentScreen.screen === 'settings' && (
            <AdminSettings
              refreshKey={refreshKey}
              onDataReset={bumpRefresh}
              onShowToast={showToast}
            />
          )}

          {currentScreen.role === 'admin' && currentScreen.screen === 'activity' && (
            <ActivityList onBack={handleBack} />
          )}

          {currentScreen.role === 'member' && currentScreen.screen === 'my-pass' && (
            <MemberMyPass
              refreshKey={refreshKey}
              onGoToPlans={() => handleSelectMemberTab('plans')}
              onShowToast={showToast}
            />
          )}

          {currentScreen.role === 'member' && currentScreen.screen === 'member-plans' && (
            <MemberPlans
              refreshKey={refreshKey}
              onPaymentCompleted={(result) => {
                bumpRefresh();
                setNavStack((prev) =>
                  pushScreen(prev, {
                    role: 'member',
                    tab: 'plans',
                    screen: 'payment-result',
                    ...result,
                  })
                );
              }}
              onShowToast={showToast}
            />
          )}

          {currentScreen.role === 'member' &&
            currentScreen.screen === 'payment-result' && (
              <PaymentResult
                status={currentScreen.status}
                planName={currentScreen.planName}
                amountStars={currentScreen.amountStars}
                expiresAt={currentScreen.expiresAt}
                onDone={() => {
                  bumpRefresh();
                  handleSelectMemberTab('pass');
                }}
                onBackToPlans={() => handleSelectMemberTab('plans')}
                onShowToast={showToast}
              />
            )}
        </main>

        <Toast toast={toast} />

        {showTabBar && (
          <TabBar
            role={role}
            activeTab={currentScreen.tab}
            onSelectAdminTab={handleSelectAdminTab}
            onSelectMemberTab={handleSelectMemberTab}
          />
        )}
      </div>
    </div>
  );
}
