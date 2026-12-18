import type { AdminTab, MemberTab, NavScreen, Role } from '../types';

export function getRootScreenForRole(role: Role): NavScreen {
  if (role === 'admin') {
    return { role: 'admin', tab: 'home', screen: 'dashboard' };
  }
  return { role: 'member', tab: 'pass', screen: 'my-pass' };
}

export function getRootScreenForAdminTab(tab: AdminTab): NavScreen {
  switch (tab) {
    case 'home':
      return { role: 'admin', tab: 'home', screen: 'dashboard' };
    case 'plans':
      return { role: 'admin', tab: 'plans', screen: 'plans' };
    case 'members':
      return { role: 'admin', tab: 'members', screen: 'members', initialFilter: 'all' };
    case 'settings':
      return { role: 'admin', tab: 'settings', screen: 'settings' };
  }
}

export function getRootScreenForMemberTab(tab: MemberTab): NavScreen {
  switch (tab) {
    case 'pass':
      return { role: 'member', tab: 'pass', screen: 'my-pass' };
    case 'plans':
      return { role: 'member', tab: 'plans', screen: 'member-plans' };
  }
}

export function isRootScreen(screen: NavScreen): boolean {
  return (
    screen.screen === 'dashboard' ||
    screen.screen === 'plans' ||
    screen.screen === 'members' ||
    screen.screen === 'settings' ||
    screen.screen === 'my-pass' ||
    screen.screen === 'member-plans'
  );
}

export function pushScreen(stack: NavScreen[], next: NavScreen): NavScreen[] {
  return [...stack, next];
}

export function popScreen(stack: NavScreen[]): NavScreen[] {
  if (stack.length <= 1) {
    return stack;
  }
  return stack.slice(0, stack.length - 1);
}

export function resetToTab(nextRoot: NavScreen): NavScreen[] {
  return [nextRoot];
}
