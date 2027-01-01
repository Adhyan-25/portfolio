import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { STORAGE_KEYS } from '../config.js';
import { DEFAULT_THEME, themes } from '../data/themes.js';
import { readStorage, writeStorage } from '../utils/storage.js';
import { playDaylight } from './themeDaylight.js';

const isValid = (id) => themes.some((t) => t.id === id);

// Current colour theme, saved in localStorage and applied as <html data-theme="...">.
export function useTheme() {
  const pending = useRef(null);
  const [theme, setThemeState] = useState(() => {
    if (import.meta.env.SSR) return DEFAULT_THEME;
    const saved = readStorage(STORAGE_KEYS.theme);
    return isValid(saved) ? saved : DEFAULT_THEME;
  });

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    const color = getComputedStyle(root).getPropertyValue('--bg').trim();
    if (color) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
  }, [theme]);

  // Returns false for an unknown theme id.
  const setTheme = useCallback((id) => {
    if (!isValid(id)) return false;

    const root = document.documentElement;
    if (root.dataset.theme === id || pending.current === id) return true;
    pending.current = id;
    playDaylight(id === 'dark', () => {
      root.dataset.theme = id;
      setThemeState(id);
      writeStorage(STORAGE_KEYS.theme, id);
      pending.current = null;
    });
    return true;
  }, []);

  return { theme, setTheme };
}
