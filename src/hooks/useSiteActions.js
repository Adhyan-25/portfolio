import { useCallback } from 'react';
import { visitHomeSection } from '../utils/sectionNavigation.js';

export function useSiteActions({ openTerminal, closeTerminal }) {
  return useCallback((action) => {
    switch (action?.type) {
      case 'goto': {
        closeTerminal();
        visitHomeSection(action.id);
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
  }, [openTerminal, closeTerminal]);
}
