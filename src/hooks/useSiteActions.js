import { useCallback } from 'react';

export function useSiteActions({ openTerminal, closeTerminal, projectSlug }) {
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
      case 'focus-terminal':
        openTerminal();
        break;
      default:
        break;
    }
  }, [openTerminal, closeTerminal, projectSlug]);
}
