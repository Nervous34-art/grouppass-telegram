
import { MOCK_ADMIN_IDS } from '../config';
import type { AdminProfile, PaymentStatus, Role } from '../types';

export interface TelegramThemeParams {
  bg_color?: string;
  secondary_bg_color?: string;
  text_color?: string;
  hint_color?: string;
  link_color?: string;
  button_color?: string;
  button_text_color?: string;
  destructive_text_color?: string;
  section_bg_color?: string;
}

export interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
}

export interface TelegramSafeAreaInset {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface TelegramWebApp {
  initData?: string;
  initDataUnsafe?: {
    user?: TelegramUser;
  };
  colorScheme?: 'light' | 'dark';
  themeParams?: TelegramThemeParams;
  viewportStableHeight?: number;
  safeAreaInset?: TelegramSafeAreaInset;
  contentSafeAreaInset?: TelegramSafeAreaInset;
  ready: () => void;
  expand: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  enableClosingConfirmation?: () => void;
  disableClosingConfirmation?: () => void;
  onEvent?: (eventType: string, callback: () => void) => void;
  offEvent?: (eventType: string, callback: () => void) => void;
  openTelegramLink?: (url: string) => void;
  openLink?: (url: string) => void;
  openInvoice?: (url: string, callback?: (status: PaymentStatus) => void) => void;
  BackButton?: {
    show: () => void;
    hide: () => void;
    onClick: (cb: () => void) => void;
    offClick: (cb: () => void) => void;
  };
  HapticFeedback?: {
    impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
    notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
  };
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebApp;
    };
  }
}

const PREVIEW_USER: TelegramUser = {
  id: 100001,
  first_name: 'Alex',
  last_name: 'Morgan',
  username: 'alexm',
};

const PREVIEW_THEME_PARAMS: TelegramThemeParams = {
  bg_color: '#ffffff',
  secondary_bg_color: '#f4f5f7',
  text_color: '#111827',
  hint_color: '#6b7280',
  button_color: '#2481cc',
  button_text_color: '#ffffff',
  link_color: '#2481cc',
  destructive_text_color: '#dc2626',
  section_bg_color: '#ffffff',
};

let previewBackHandler: (() => void) | null = null;

function createMockWebApp(): TelegramWebApp {
  return {
    initData: '',
    initDataUnsafe: {
      user: PREVIEW_USER,
    },
    colorScheme: 'light',
    themeParams: PREVIEW_THEME_PARAMS,
    viewportStableHeight: typeof window !== 'undefined' ? window.innerHeight : 844,
    safeAreaInset: { top: 0, bottom: 0, left: 0, right: 0 },
    contentSafeAreaInset: { top: 0, bottom: 0, left: 0, right: 0 },
    ready: () => {},
    expand: () => {},
    setHeaderColor: () => {},
    setBackgroundColor: () => {},
    enableClosingConfirmation: () => {},
    disableClosingConfirmation: () => {},
    onEvent: () => {},
    offEvent: () => {},
    openTelegramLink: () => {},
    openLink: () => {},
    BackButton: {
      show: () => {},
      hide: () => {},
      onClick: (cb) => {
        previewBackHandler = cb;
      },
      offClick: (cb) => {
        if (previewBackHandler === cb) {
          previewBackHandler = null;
        }
      },
    },
    HapticFeedback: {
      impactOccurred: () => {},
      notificationOccurred: () => {},
    },
  };
}

const mockWebAppInstance = createMockWebApp();

export function isRealTelegramEnvironment(): boolean {
  try {
    const wa = window.Telegram?.WebApp;
    return Boolean(
      wa &&
      typeof wa.initData === 'string' &&
      wa.initData.length > 0
    );
  } catch {
    return false;
  }
}

export function getTelegramWebApp(): TelegramWebApp {
  if (isRealTelegramEnvironment() && window.Telegram?.WebApp) {
    return window.Telegram.WebApp;
  }
  return mockWebAppInstance;
}

/**
 * Returns the original Telegram-signed initData string.
 * Never use initDataUnsafe as backend authentication.
 */
export function getTelegramInitData(): string {
  if (!isRealTelegramEnvironment()) {
    return '';
  }

  return window.Telegram?.WebApp?.initData ?? '';
}

export function initTelegramApp(): { isPreviewMode: boolean } {
  const real = isRealTelegramEnvironment();
  const wa = getTelegramWebApp();

  try {
    wa.ready();
  } catch {
    // No-op
  }

  try {
    wa.expand();
  } catch {
    // No-op
  }

  try {
    const bg =
      wa.themeParams?.bg_color ||
      (wa.colorScheme === 'dark' ? '#17212b' : '#ffffff');

    wa.setHeaderColor?.(bg);
    wa.setBackgroundColor?.(bg);
  } catch {
    // No-op
  }

  return { isPreviewMode: !real };
}

export function getTelegramUser(): AdminProfile {
  try {
    const user = getTelegramWebApp().initDataUnsafe?.user;

    if (user && user.first_name) {
      return {
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        username: user.username,
        photoUrl: user.photo_url,
      };
    }
  } catch {
    // Fallback below
  }

  return {
    id: 0,
    firstName: 'Guest',
  };
}

export function detectInitialRole(): Role {
  if (!isRealTelegramEnvironment()) {
    return 'admin';
  }

  const user = getTelegramUser();
  return MOCK_ADMIN_IDS.includes(user.id) ? 'admin' : 'member';
}

export function setClosingConfirmation(enabled: boolean): void {
  try {
    const wa = getTelegramWebApp();

    if (enabled) {
      wa.enableClosingConfirmation?.();
    } else {
      wa.disableClosingConfirmation?.();
    }
  } catch {
    // No-op
  }
}

export function hapticImpact(
  style: 'light' | 'medium' | 'heavy' = 'light'
): void {
  try {
    getTelegramWebApp().HapticFeedback?.impactOccurred(style);
  } catch {
    // No-op
  }
}

export function hapticNotification(
  type: 'success' | 'error' | 'warning'
): void {
  try {
    getTelegramWebApp().HapticFeedback?.notificationOccurred(type);
  } catch {
    // No-op
  }
}

export function syncTelegramBackButton(
  visible: boolean,
  onBack: () => void
): () => void {
  const wa = getTelegramWebApp();

  try {
    if (visible) {
      wa.BackButton?.show();
      wa.BackButton?.onClick(onBack);
    } else {
      wa.BackButton?.hide();
    }
  } catch {
    // No-op
  }

  return () => {
    try {
      wa.BackButton?.offClick(onBack);
    } catch {
      // No-op
    }
  };
}

export function openTelegramUrl(
  url: string,
  onPreviewFallback?: (message: string) => void
): void {
  if (isRealTelegramEnvironment()) {
    try {
      const wa = getTelegramWebApp();

      if (url.includes('t.me/')) {
        wa.openTelegramLink?.(url);
      } else {
        wa.openLink?.(url);
      }

      return;
    } catch {
      // Fall through to preview callback
    }
  }

  onPreviewFallback?.(`Preview mode: would open ${url.replace('https://', '')}`);
}

export function openExternalUrl(
  url: string,
  onPreviewFallback?: (message: string) => void
): void {
  if (isRealTelegramEnvironment()) {
    try {
      getTelegramWebApp().openLink?.(url);
      return;
    } catch {
      // Fall through
    }
  }

  onPreviewFallback?.(`Preview mode: would open ${url.replace('https://', '')}`);
}
