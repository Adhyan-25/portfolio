const sections = new Set(['top', 'main', 'projects', 'skills', 'about', 'education', 'contact', 'more-projects']);
const jumpKey = 'portfolio:section-jump';

export function portfolioSection(hash) {
  if (hash === '#journey') return 'education';
  const id = hash === '#live-work' ? 'projects' : hash.slice(1);
  return sections.has(id) ? id : null;
}

export function readInitialSection() {
  const direct = portfolioSection(window.location.hash);
  if (direct || window.location.pathname !== '/') return direct;
  try {
    const { id, expires } = JSON.parse(sessionStorage.getItem(jumpKey)) ?? {};
    return sections.has(id) && expires > Date.now() ? id : null;
  } catch {
    return null;
  }
}

export function clearPendingSection() {
  try { sessionStorage.removeItem(jumpKey); } catch { /* storage can be disabled */ }
}

export function cleanSectionHash() {
  const { hash, pathname, search } = window.location;
  if (portfolioSection(hash)) window.history.replaceState(window.history.state, '', pathname + search);
}

export function scrollToPortfolioSection(id, { instant = false, focus = true } = {}) {
  const target = document.getElementById(id);
  if (!target || !sections.has(id)) return false;
  if (document.querySelector('.home-story')) document.documentElement.setAttribute('data-story-anchor', '');
  if (focus) {
    if (!target.hasAttribute('tabindex') && target.tabIndex < 0) target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
  target.scrollIntoView({ behavior: instant ? 'instant' : 'auto' });
  return true;
}

export function visitHomeSection(id, search = '') {
  if (!sections.has(id)) return false;
  if (window.location.pathname === '/' && (search === window.location.search || search === '')) {
    return scrollToPortfolioSection(id);
  }
  try {
    sessionStorage.setItem(jumpKey, JSON.stringify({ id, expires: Date.now() + 30_000 }));
    window.location.assign('/' + search);
  } catch {
    // Fall back to a normal link when storage is blocked; the destination still cleans it.
    window.location.assign('/' + search + '#' + id);
  }
  return true;
}
