import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useGlobalShortcuts } from './hooks/useGlobalShortcuts.js';
import { useCursorMotion } from './hooks/useCursorMotion.js';
import { useTouchStoryPacing } from './hooks/useTouchStoryPacing.js';
import { useEditorialRevealFallback } from './hooks/useEditorialRevealFallback.js';
import { useSiteActions } from './hooks/useSiteActions.js';
import { buildPaletteItems } from './utils/palette.js';
import { projects } from './data/projects.js';
import { profile } from './data/profile.js';

import Footer from './components/layout/Footer.jsx';
import Navigation from './components/layout/Navigation.jsx';
import FeaturedProjects from './components/projects/FeaturedProjects.jsx';
import About from './components/sections/About.jsx';
import Contact from './components/sections/Contact.jsx';
import Education from './components/sections/Education.jsx';
import Hero from './components/sections/Hero.jsx';
import Skills from './components/sections/Skills.jsx';
import Terminal from './components/terminal/Terminal.jsx';
import CommandPalette from './components/ui/CommandPalette.jsx';
import ScrollProgress from './components/ui/ScrollProgress.jsx';
import RouteLoading from './components/ui/RouteLoading.jsx';
import BootScreen, { shouldSkipBoot } from './components/ui/BootScreen.jsx';

const ProjectPage = lazy(() => import('./components/projects/ProjectPage.jsx'));

function projectSlugFromPath(pathname) {
  const match = pathname.match(/^\/projects\/([^/]+)\/?$/);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

export default function App() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [intro, setIntro] = useState(() => shouldSkipBoot() ? 'skip' : 'boot');
  const revealIntro = useCallback(() => setIntro('reveal'), []);
  const completeIntro = useCallback(() => setIntro('ready'), []);
  const [terminalUsed, setTerminalUsed] = useState(false);
  const terminalDialog = useRef(null);
  const initialFragment = useRef(Boolean(window.location.hash));
  const projectSlug = projectSlugFromPath(window.location.pathname);
  const project = projects.find((item) => item.slug === projectSlug);
  const paletteItems = useMemo(buildPaletteItems, []);

  const openPalette = useCallback(() => {
    terminalDialog.current?.close();
    setPaletteOpen(true);
  }, []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const openTerminal = useCallback(() => {
    setTerminalUsed(true);
    terminalDialog.current?.showModal();
    requestAnimationFrame(() => document.getElementById('terminal-input')?.focus());
  }, []);
  const closeTerminal = useCallback(() => terminalDialog.current?.close(), []);
  const performAction = useSiteActions({ openTerminal, closeTerminal, projectSlug });
  const onPaletteSelect = useCallback((item) => performAction(item.action), [performAction]);
  useGlobalShortcuts({ enabled: true, onOpenPalette: openPalette, onFocusTerminal: openTerminal });
  useCursorMotion();
  useTouchStoryPacing(!projectSlug);
  useEditorialRevealFallback(projectSlug ?? 'home');

  useLayoutEffect(() => {
    document.documentElement.dataset.intro = intro;
  }, [intro]);

  // Explicit links take precedence over touch-scroll checkpoints.
  useLayoutEffect(() => {
    if (projectSlug) return undefined;
    const root = document.documentElement;
    const mode = window.matchMedia('(max-width: 53rem) and (orientation: portrait) and (pointer: coarse) and (prefers-reduced-motion: no-preference)');
    const resume = () => root.removeAttribute('data-story-anchor');
    const align = () => {
      if (!mode.matches || !window.location.hash) return resume();
      root.setAttribute('data-story-anchor', '');
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
    };
    const followLink = (event) => {
      if (mode.matches && event.target instanceof Element && event.target.closest('a[href^="#"]')) {
        root.setAttribute('data-story-anchor', '');
      }
    };
    if (mode.matches && window.location.hash) root.setAttribute('data-story-anchor', '');
    document.addEventListener('touchmove', resume, { passive: true });
    document.addEventListener('click', followLink, true);
    window.addEventListener('hashchange', align);
    return () => {
      document.removeEventListener('touchmove', resume);
      document.removeEventListener('click', followLink, true);
      window.removeEventListener('hashchange', align);
      resume();
    };
  }, [projectSlug]);

  useEffect(() => {
    document.title = projectSlug
      ? `${project?.title ?? 'Project not found'} | ${profile.name}`
      : `${profile.name} | ${profile.role}`;
    const { pathname, search, hash } = window.location;
    const anchor = pathname === '/' && hash === '#live-work' ? '#projects' : hash;
    if (anchor !== hash) window.history.replaceState(window.history.state, '', pathname + search + anchor);
    if (!anchor || performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return undefined;

    const align = () => document.getElementById(anchor.slice(1))?.scrollIntoView({ behavior: 'instant' });
    align();
    if (projectSlug || !initialFragment.current) return undefined;

    // Desktop scroll stories size their runways after mounting. Follow only
    // those startup layout changes; the first user input gives scrolling back.
    let frame = 0;
    let deadline = 0;
    let observer;
    const input = ['wheel', 'touchstart', 'pointerdown', 'keydown', 'hashchange'];
    const clear = () => {
      cancelAnimationFrame(frame);
      clearTimeout(deadline);
      observer?.disconnect();
      input.forEach((event) => window.removeEventListener(event, cancel));
    };
    const cancel = () => {
      initialFragment.current = false;
      clear();
    };
    const schedule = () => {
      if (frame || !initialFragment.current) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (window.location.hash === anchor) align();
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
    return clear;
  }, [projectSlug, project]);

  return (
    <>
      <ScrollProgress />
      <a className="skip-link" href="#main">Skip to content</a>
      <Navigation
        projectPage={Boolean(projectSlug)}
        onOpenPalette={openPalette}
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
            <FeaturedProjects />
            <Skills />
            <About />
            <Education />
            <Contact />
          </>
        )}
      </main>
      <Footer />
      <dialog className="terminal-dialog" ref={terminalDialog} aria-labelledby="terminal-title">
        <div className="terminal-dialog__head">
          <h2 id="terminal-title">Interactive terminal</h2>
          <button type="button" className="header-tool" onClick={closeTerminal} aria-label="Close terminal">
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {terminalUsed && <Terminal theme="light" onAction={performAction} />}
      </dialog>
      <CommandPalette open={paletteOpen} items={paletteItems} onSelect={onPaletteSelect} onClose={closePalette} />
      {(intro === 'boot' || intro === 'reveal') && <BootScreen onReveal={revealIntro} onDone={completeIntro} />}
    </>
  );
}
