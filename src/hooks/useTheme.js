import { useCallback, useEffect, useRef, useState } from 'react';
import { STORAGE_KEYS } from '../config.js';
import { DEFAULT_THEME, themes } from '../data/themes.js';
import { readStorage, writeStorage } from '../utils/storage.js';

const isValid = (id) => themes.some((t) => t.id === id);

// Current colour theme, saved in localStorage and applied as <html data-theme="...">.
export function useTheme() {
  const [theme, setThemeState] = useState(() => {
    const saved = readStorage(STORAGE_KEYS.theme);
    return isValid(saved) ? saved : DEFAULT_THEME;
  });
  const transitionTimer = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => () => {
    if (transitionTimer.current) window.clearTimeout(transitionTimer.current);
  }, []);

  // Returns false for an unknown theme id.
  const setTheme = useCallback((id) => {
    if (!isValid(id)) return false;

    const root = document.documentElement;
    if (root.dataset.theme !== id) {
      if (transitionTimer.current) window.clearTimeout(transitionTimer.current);
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        root.classList.remove('theme-transitioning');
      } else {
        root.classList.add('theme-transitioning');
        transitionTimer.current = window.setTimeout(() => {
          root.classList.remove('theme-transitioning');
          transitionTimer.current = null;
        }, 360);
      }
      root.dataset.theme = id;
    }

    setThemeState(id);
    writeStorage(STORAGE_KEYS.theme, id);
    return true;
  }, []);

  return { theme, setTheme };
}
