import { useEffect, useState } from 'react';
import { getTelegramWebApp, isRealTelegramEnvironment } from '../lib/telegram';

export type ColorScheme = 'light' | 'dark';

function applyThemeAndViewport(schemeOverride?: ColorScheme): ColorScheme {
  const wa = getTelegramWebApp();
  const isReal = isRealTelegramEnvironment();
  const scheme: ColorScheme =
    schemeOverride ?? (wa.colorScheme === 'dark' ? 'dark' : 'light');

  const root = document.documentElement;
  if (scheme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  const tp = isReal ? wa.themeParams : undefined;
  const fallback =
    scheme === 'dark'
      ? {
          bg: '#17212b',
          bgSecondary: '#232e3c',
          text: '#f3f4f6',
          hint: '#9ca3af',
          accent: '#5288c1',
          accentText: '#ffffff',
          link: '#6ab2f2',
          danger: '#f87171',
        }
      : {
          bg: '#ffffff',
          bgSecondary: '#f4f5f7',
          text: '#111827',
          hint: '#6b7280',
          accent: '#2481cc',
          accentText: '#ffffff',
          link: '#2481cc',
          danger: '#dc2626',
        };

  const bg = tp?.bg_color || fallback.bg;
  const bgSecondary = tp?.secondary_bg_color || tp?.section_bg_color || fallback.bgSecondary;
  const text = tp?.text_color || fallback.text;
  const hint = tp?.hint_color || fallback.hint;
  const accent = tp?.button_color || fallback.accent;
  const accentText = tp?.button_text_color || fallback.accentText;
  const link = tp?.link_color || fallback.link;
  const danger = tp?.destructive_text_color || fallback.danger;

  root.style.setProperty('--bg', bg);
  root.style.setProperty('--bg-secondary', bgSecondary);
  root.style.setProperty('--text', text);
  root.style.setProperty('--text-hint', hint);
  root.style.setProperty('--accent', accent);
  root.style.setProperty('--accent-text', accentText);
  root.style.setProperty('--link', link);
  root.style.setProperty('--danger', danger);

  const viewportHeight =
    wa.viewportStableHeight && wa.viewportStableHeight > 0
      ? `${wa.viewportStableHeight}px`
      : '100dvh';
  root.style.setProperty('--viewport-height', viewportHeight);

  if (wa.safeAreaInset) {
    root.style.setProperty('--safe-top', `${wa.safeAreaInset.top}px`);
    root.style.setProperty('--safe-bottom', `${wa.safeAreaInset.bottom}px`);
  }
  if (wa.contentSafeAreaInset) {
    root.style.setProperty('--content-safe-top', `${wa.contentSafeAreaInset.top}px`);
    root.style.setProperty('--content-safe-bottom', `${wa.contentSafeAreaInset.bottom}px`);
  }

  try {
    wa.setHeaderColor?.(bg);
    wa.setBackgroundColor?.(bg);
  } catch {
    // No-op
  }

  return scheme;
}

export function useTelegramTheme() {
  const [previewScheme, setPreviewScheme] = useState<ColorScheme | undefined>(undefined);
  const [activeScheme, setActiveScheme] = useState<ColorScheme>(() =>
    applyThemeAndViewport()
  );

  useEffect(() => {
    const wa = getTelegramWebApp();
    const sync = () => {
      const resolved = applyThemeAndViewport(previewScheme);
      setActiveScheme(resolved);
    };

    sync();

    try {
      wa.onEvent?.('themeChanged', sync);
      wa.onEvent?.('viewportChanged', sync);
      wa.onEvent?.('safeAreaChanged', sync);
      wa.onEvent?.('contentSafeAreaChanged', sync);
    } catch {
      // No-op
    }

    return () => {
      try {
        wa.offEvent?.('themeChanged', sync);
        wa.offEvent?.('viewportChanged', sync);
        wa.offEvent?.('safeAreaChanged', sync);
        wa.offEvent?.('contentSafeAreaChanged', sync);
      } catch {
        // No-op
      }
    };
  }, [previewScheme]);

  const togglePreviewTheme = () => {
    setPreviewScheme((prev) => {
      const current = prev ?? activeScheme;
      return current === 'light' ? 'dark' : 'light';
    });
  };

  return {
    colorScheme: activeScheme,
    togglePreviewTheme,
  };
}
