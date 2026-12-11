import { useCallback } from 'react';
import { themes } from '../data/themes.js';

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function revealPortfolioSection(id, behavior = prefersReducedMotion() ? 'instant' : 'smooth') {
  const target = document.getElementById(id);
  if (!target) return;
  const disclosure = target.closest('details.portfolio-optional');
  if (disclosure) disclosure.open = true;
  (disclosure ?? target).scrollIntoView({ behavior, block: 'start' });
}

// Shared actions for section navigation, portfolio search and theme switching.
export function useSiteActions({ setTheme, notify }) {
  return useCallback(
    async (action) => {
      switch (action?.type) {
        case 'goto':
          revealPortfolioSection(action.id);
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
    [setTheme, notify],
  );
}
