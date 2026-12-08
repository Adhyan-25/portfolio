import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useGlobalShortcuts } from './hooks/useGlobalShortcuts.js';
import { useResume } from './hooks/useResume.js';
import { useSiteActions } from './hooks/useSiteActions.js';
import { useTheme } from './hooks/useTheme.js';
import { useToast } from './hooks/useToast.js';
import { buildPaletteItems } from './utils/palette.js';
import { themes } from './data/themes.js';
import { projects } from './data/projects.js';

import Footer from './components/layout/Footer.jsx';
import Navigation from './components/layout/Navigation.jsx';
import Toast from './components/layout/Toast.jsx';
import FeaturedProjects from './components/projects/FeaturedProjects.jsx';
import ProjectExplorer from './components/projects/ProjectExplorer.jsx';
import ProjectPage from './components/projects/ProjectPage.jsx';
import About from './components/sections/About.jsx';
import Contact from './components/sections/Contact.jsx';
import Education from './components/sections/Education.jsx';
import Hero from './components/sections/Hero.jsx';
import Skills from './components/sections/Skills.jsx';
import BootScreen, { shouldSkipBoot } from './components/ui/BootScreen.jsx';
import CommandPalette from './components/ui/CommandPalette.jsx';
import GlobalPointerGlow from './components/ui/GlobalPointerGlow.jsx';
import ScrollProgress from './components/ui/ScrollProgress.jsx';

function projectSlugFromPath(pathname) {
  const match = pathname.match(/^\/projects\/([^/]+)\/?$/);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
}

// App owns the shared state and wires the pieces together. Content lives in
// src/data, settings in src/config.js, and page actions in hooks/useSiteActions.js.
export default function App() {
  const resume = useResume();
  const { theme, setTheme } = useTheme();
  const { message: toast, notify } = useToast();
  const [booted, setBooted] = useState(shouldSkipBoot);
  const [selectedSlug, setSelectedSlug] = useState(null);
  const [projectPageSlug, setProjectPageSlug] = useState(() => projectSlugFromPath(window.location.pathname));
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [themeTransitioning, setThemeTransitioning] = useState(false);
  const [themeRequest, setThemeRequest] = useState(() => ({ id: 0, theme }));
  const transitionSequence = useRef(0);
  const desiredTheme = useRef(theme);

  const performAction = useSiteActions({ resume, setTheme, notify, setSelectedSlug });
  const paletteItems = useMemo(buildPaletteItems, []);
  const projectPage = projects.find((project) => project.slug === projectPageSlug);

  useEffect(() => {
    desiredTheme.current = theme;
  }, [theme]);

  const switchTheme = useCallback(async (id, origin, quiet = false) => {
    if (!themes.some((item) => item.id === id) || id === desiredTheme.current) return;

    const sequence = ++transitionSequence.current;
    desiredTheme.current = id;
    if (id === theme) {
      // A quick toggle back to the currently applied mode cancels a pending change.
      setThemeTransitioning(false);
      return;
    }

    const root = document.documentElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pause = (duration) => new Promise((resolve) => window.setTimeout(resolve, duration));
    setThemeTransitioning(true);

    // Let the live previews fade behind their loading veil before changing the page.
    if (!reduceMotion) await pause(180);
    if (sequence !== transitionSequence.current) return;

    const rect = origin ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const x = Math.max(0, Math.min(window.innerWidth, rect.x));
    const y = Math.max(0, Math.min(window.innerHeight, rect.y));
    const radius = Math.ceil(Math.max(
      Math.hypot(x, y),
      Math.hypot(window.innerWidth - x, y),
      Math.hypot(x, window.innerHeight - y),
      Math.hypot(window.innerWidth - x, window.innerHeight - y),
    ));
    root.style.setProperty('--theme-origin-x', `${x}px`);
    root.style.setProperty('--theme-origin-y', `${y}px`);
    root.style.setProperty('--theme-reveal-radius', `${radius}px`);

    const applyTheme = () => {
      if (!setTheme(id)) return;
      setThemeRequest({ id: sequence, theme: id });
      if (!quiet) notify(`Theme: ${themes.find((item) => item.id === id)?.label ?? id}`);
    };

    let applied = false;
    if (!reduceMotion && typeof document.startViewTransition === 'function') {
      try {
        const transition = document.startViewTransition(() => {
          if (sequence !== transitionSequence.current) return;
          flushSync(() => {
            if (sequence !== transitionSequence.current) return;
            applyTheme();
            applied = true;
          });
        });
        await transition.finished;
      } catch {
        if (!applied && sequence === transitionSequence.current) {
          root.classList.add('theme-fallback-transition');
          flushSync(() => {
            applyTheme();
            applied = true;
          });
          await pause(320);
        }
      }
    } else {
      if (!reduceMotion) root.classList.add('theme-fallback-transition');
      flushSync(() => {
        applyTheme();
        applied = true;
      });
      if (!reduceMotion) await pause(320);
    }

    if (sequence === transitionSequence.current) {
      root.classList.remove('theme-fallback-transition');
      setThemeTransitioning(false);
    }
  }, [notify, setTheme, theme]);

  const perform = useCallback((action) => {
    if (action?.type === 'set-theme') {
      return switchTheme(action.id, action.origin, action.quiet);
    }
    return performAction(action);
  }, [performAction, switchTheme]);

  const finishBoot = useCallback(() => setBooted(true), []);
  const openPalette = useCallback(() => setPaletteOpen(true), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const openProjectPage = useCallback((slug) => {
    const project = projects.find((item) => item.slug === slug);
    if (!project) return;
    window.history.pushState(null, '', `/projects/${encodeURIComponent(project.slug)}`);
    setProjectPageSlug(project.slug);
    window.scrollTo(0, 0);
  }, []);

  const restartHome = useCallback(() => {
    if (projectPageSlug) {
      window.history.pushState(null, '', '/');
      setProjectPageSlug(null);
    } else {
      window.history.replaceState(null, '', '/');
    }
    setBooted(true);
    setSelectedSlug(null);
    setPaletteOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [projectPageSlug]);
  const focusTerminal = useCallback(() => perform({ type: 'focus-terminal' }), [perform]);
  const onPaletteSelect = useCallback((item) => perform(item.action), [perform]);
  const changeTheme = useCallback((origin) => {
    const id = desiredTheme.current === 'dark' ? 'light' : 'dark';
    return perform({ type: 'set-theme', id, origin });
  }, [perform]);

  useGlobalShortcuts({ enabled: booted, onOpenPalette: openPalette, onFocusTerminal: focusTerminal });

  useEffect(() => {
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    return () => { window.history.scrollRestoration = previousRestoration; };
  }, []);

  useEffect(() => {
    const syncProjectRoute = () => {
      setProjectPageSlug(projectSlugFromPath(window.location.pathname));
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', syncProjectRoute);
    return () => window.removeEventListener('popstate', syncProjectRoute);
  }, []);

  return (
    <>
      <ScrollProgress />
      <GlobalPointerGlow />
      {!booted && !projectPageSlug && <BootScreen onDone={finishBoot} ready={resume.status !== 'checking'} />}
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {!projectPageSlug && <Navigation resume={resume} onNotify={notify} onOpenPalette={openPalette} theme={theme} onThemeChange={changeTheme} onHome={restartHome} />}

      <main id="main">
        {projectPageSlug ? (
          <ProjectPage project={projectPage} onHome={restartHome} theme={theme} onThemeChange={changeTheme} />
        ) : (
          <>
            <Hero resume={resume} theme={theme} active={booted} onAction={perform} />
            <FeaturedProjects
              theme={theme}
              themeRequestId={themeRequest.id}
              themeTransitioning={themeTransitioning}
              onOpenProject={openProjectPage}
            />
            <About />
            <ProjectExplorer onSelect={openProjectPage} />
            <Skills />
            <Education />
            <Contact resume={resume} onNotify={notify} />
          </>
        )}
      </main>

      {!projectPageSlug && <Footer />}
      <Toast message={toast} />
      <CommandPalette open={paletteOpen} items={paletteItems} onSelect={onPaletteSelect} onClose={closePalette} />
    </>
  );
}
