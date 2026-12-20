import { useCallback } from 'react';
import { visitHomeSection } from '../utils/sectionNavigation.js';
import { projectUrl } from '../utils/urls.js';

export function useSiteActions(closeTerminal) {
  return useCallback((action) => {
    switch (action?.type) {
      case 'goto': {
        closeTerminal();
        visitHomeSection(action.id);
        break;
      }
      case 'open-project':
        closeTerminal();
        window.location.href = projectUrl(action.slug);
        break;
      case 'link':
        if (action.external) window.open(action.href, '_blank', 'noopener,noreferrer');
        else window.location.href = action.href;
        break;
      default:
        break;
    }
  }, [closeTerminal]);
}
