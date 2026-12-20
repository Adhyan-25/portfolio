import { lazy, memo, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useGlobalShortcuts } from './hooks/useGlobalShortcuts.js';
import { useCursorMotion } from './hooks/useCursorMotion.js';
import { useTheme } from './hooks/useTheme.js';
import { useEditorialRevealFallback } from './hooks/useEditorialRevealFallback.js';
import { useSiteActions } from './hooks/useSiteActions.js';
import { cleanSectionHash, clearPendingSection, portfolioSection, readInitialSection, scrollToPortfolioSection, visitHomeSection } from './utils/sectionNavigation.js';
import { projects } from './data/projects.js';
import { projectSlugFromPath } from './utils/urls.js';
import { profile } from './data/profile.js';

import Navigation from './components/layout/Navigation.jsx';
import FeaturedProjects from './components/projects/FeaturedProjects.jsx';
import About from './components/sections/About.jsx';
import Contact from './components/sections/Contact.jsx';
import Education from './components/sections/Education.jsx';
import Hero from './components/sections/Hero.jsx';
import Skills from './components/sections/Skills.jsx';
import ScrollProgress from './components/ui/ScrollProgress.jsx';
import RouteLoading from './components/ui/RouteLoading.jsx';
import BootScreen, { shouldSkipBoot } from './components/ui/BootScreen.jsx';

const ProjectPage = lazy(() => import('./components/projects/ProjectPage.jsx'));
const Terminal = lazy(() => import('./components/terminal/Terminal.jsx'));

// Boot progress and dialog state do not change the chapters below the hero.
const HomeChapters = memo(function HomeChapters() {
  return (
    <>
      <FeaturedProjects />
      <Skills />
      <About />
      <Education />
      <Contact />
    </>
  );
});

function isTerminalBackdrop(event) {
  if (event.target !== event.currentTarget) return false;
  const { left, top, right, bottom } = event.currentTarget.getBoundingClientRect();
  return event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom;
}

export default function App() {
  const { theme, setTheme } = useTheme();
  const [initialSection] = useState(readInitialSection);
  const [intro, setIntro] = useState(() => initialSection || shouldSkipBoot() ? 'skip' : 'boot');
  const revealIntro = useCallback(() => setIntro('reveal'), []);
  const completeIntro = useCallback(() => setIntro('ready'), []);
  const [terminalUsed, setTerminalUsed] = useState(false);
  const terminalDialog = useRef(null);
  const backdropPress = useRef(false);
  const projectSlug = projectSlugFromPath(window.location.pathname);
  const project = projects.find((item) => item.slug === projectSlug);
  const openTerminal = useCallback(() => {
    const dialog = terminalDialog.current;
    if (!dialog) return;
    setTerminalUsed(true);
    dialog.showModal();
    // Touch devices should not summon the software keyboard on open/reopen.
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) {
      dialog.querySelector('.terminal-dialog__head button')?.focus({ preventScroll: true });
    } else {
      requestAnimationFrame(() => {
        if (dialog.open) dialog.querySelector('#terminal-input')?.focus({ preventScroll: true });
      });
    }
  }, []);
  const closeTerminal = useCallback(() => terminalDialog.current?.close(), []);
  const performAction = useSiteActions(closeTerminal);
  useGlobalShortcuts(openTerminal);
  useCursorMotion();
  useEditorialRevealFallback(projectSlug ?? 'home');

  useLayoutEffect(() => {
    document.documentElement.dataset.intro = intro;
  }, [intro]);

  // Route-level styles stay stable as the scroll stories swap SVG children.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute('data-home', !projectSlug);
    return () => root.removeAttribute('data-home');
  }, [projectSlug]);

  // Preserve real links for keyboard navigation and copying; use the same
  // destinations without changing the address on ordinary site clicks.
  useLayoutEffect(() => {
    const root = document.documentElement;
    const resume = () => root.removeAttribute('data-story-anchor');
    const followLink = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
      const url = new URL(link.href);
      const id = portfolioSection(url.hash);
      if (!id || url.origin !== window.location.origin) return;
      const here = url.pathname === window.location.pathname && url.search === window.location.search;
      const moved = here ? scrollToPortfolioSection(id) : url.pathname === '/' && visitHomeSection(id, url.search);
      if (moved) {
        event.preventDefault();
        cleanSectionHash();
      }
    };
    const followHash = () => {
      const id = portfolioSection(window.location.hash);
      if (id && scrollToPortfolioSection(id, { instant: true })) cleanSectionHash();
    };
    if (window.location.pathname === '/') clearPendingSection();
    document.addEventListener('click', followLink);
    document.addEventListener('touchmove', resume, { passive: true });
    window.addEventListener('hashchange', followHash);
    return () => {
      document.removeEventListener('click', followLink);
      document.removeEventListener('touchmove', resume);
      window.removeEventListener('hashchange', followHash);
      resume();
    };
  }, []);

  useEffect(() => {
    document.title = projectSlug
      ? `${project?.title ?? 'Project not found'} | ${profile.name}`
      : `${profile.name} | ${profile.role}`;
    if (!initialSection) return undefined;
    cleanSectionHash();
    if (performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return undefined;
    const align = () => scrollToPortfolioSection(initialSection, { instant: true, focus: false });
    align();
    if (projectSlug) return undefined;

    // Desktop scroll stories size their runways after mounting. Follow only
    // those startup layout changes; the first user input gives scrolling back.
    let frame = 0;
    let deadline = 0;
    let observer;
    let tracking = true;
    const input = ['wheel', 'touchstart', 'pointerdown', 'keydown', 'hashchange'];
    const clear = () => {
      cancelAnimationFrame(frame);
      clearTimeout(deadline);
      observer?.disconnect();
      input.forEach((event) => window.removeEventListener(event, cancel));
    };
    const cancel = () => {
      tracking = false;
      clear();
    };
    const schedule = () => {
      if (frame || !tracking) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (tracking) align();
      });
    };
    input.forEach((event) => window.addEventListener(event, cancel, { passive: true }));
    if ('ResizeObserver' in window) {
      observer = new ResizeObserver(schedule);
      for (const id of ['main', 'projects', 'skills', 'about', 'education']) {
        const element = document.getElementById(id);
        if (element) observer.observe(element);
      }
    }
    schedule();
    deadline = window.setTimeout(cancel, 2800);
    return cancel;
  }, [projectSlug, project, initialSection]);

  return (
    <>
      <ScrollProgress />
      <a className="skip-link" href="#main">Skip to content</a>
      <Navigation
        projectPage={Boolean(projectSlug)}
        theme={theme}
        onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        onOpenTerminal={openTerminal}
      />
      <main id="main" className={projectSlug ? undefined : 'home-story'} tabIndex={-1}>
        {projectSlug ? (
          <Suspense fallback={<RouteLoading />}>
            <ProjectPage project={project} />
          </Suspense>
        ) : (
          <>
            <Hero introReady={intro === 'ready' || intro === 'skip'} />
            <HomeChapters />
          </>
        )}
      </main>
      <dialog className="terminal-dialog" ref={terminalDialog} aria-labelledby="terminal-title"
        onPointerDown={(event) => { backdropPress.current = isTerminalBackdrop(event); }}
        onPointerCancel={() => { backdropPress.current = false; }}
        onClick={(event) => {
          const dismiss = backdropPress.current && isTerminalBackdrop(event);
          backdropPress.current = false;
          if (dismiss) closeTerminal();
        }}>
        <div className="terminal-dialog__head">
          <h2 id="terminal-title">Interactive terminal</h2>
          <button type="button" className="header-tool" onClick={closeTerminal} aria-label="Close terminal">
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {terminalUsed && (
          <Suspense fallback={<span role="status">Loading terminal…</span>}>
            <Terminal theme={theme} onAction={performAction} />
          </Suspense>
        )}
      </dialog>
      {(intro === 'boot' || intro === 'reveal') && <BootScreen onReveal={revealIntro} onDone={completeIntro} />}
    </>
  );
}
