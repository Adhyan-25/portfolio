import { useCallback } from 'react';
import { themes } from '../data/themes.js';

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Shared actions for section navigation, portfolio search and theme switching.
export function useSiteActions({ setTheme, notify }) {
  const goTo = useCallback((id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  }, []);

  return useCallback(
    async (action) => {
      switch (action?.type) {
        case 'goto':
          goTo(action.id);
          break;
        case 'set-theme':
          if (setTheme(action.id) && !action.quiet) {
            notify(`Theme: ${themes.find((t) => t.id === action.id)?.label ?? action.id}`);
          }
          break;
        case 'link':
          if (action.external) window.open(action.href, '_blank', 'noopener,noreferrer');
          else window.location.href = action.href;
          break;
        default:
          break;
      }
    },
    [goTo, setTheme, notify],
  );
}
