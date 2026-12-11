import { useCallback } from 'react';
import { useTheme } from './useTheme.js';

export function useSiteActions({ openTerminal, closeTerminal, projectSlug }) {
  const { setTheme } = useTheme();

  return useCallback((action) => {
    switch (action?.type) {
      case 'goto': {
        closeTerminal();
        const fragment = `#${action.id}`;
        if (projectSlug || window.location.hash !== fragment) {
          window.location.href = `/${fragment}`;
        } else {
          document.getElementById(action.id)?.scrollIntoView();
        }
        break;
      }
      case 'open-project':
        closeTerminal();
        window.location.href = `/projects/${encodeURIComponent(action.slug)}`;
        break;
      case 'link':
        if (action.external) window.open(action.href, '_blank', 'noopener,noreferrer');
        else window.location.href = action.href;
        break;
      case 'set-theme':
        setTheme(action.id);
        break;
      case 'focus-terminal':
        openTerminal();
        break;
      default:
        break;
    }
  }, [openTerminal, closeTerminal, projectSlug, setTheme]);
}
