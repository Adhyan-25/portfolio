import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import { projects } from '../../data/projects.js';
import ProjectCover from './ProjectCover.jsx';
import BrowserPreview from './BrowserPreview.jsx';
import { PixelHeadingText } from '../sections/PixelTitle.jsx';
import HaloStitch from './notebookEmbroidery/HaloStitch.jsx';
import KnightStitch from './notebookEmbroidery/KnightStitch.jsx';
import MarketStitch from './notebookEmbroidery/MarketStitch.jsx';
import GuideStitch from './notebookEmbroidery/GuideStitch.jsx';

const featured = projects.filter((project) => project.featured && project.coverAlt);
const archive = projects.filter((project) => !featured.includes(project));
const archiveDesktopQuery = '(min-width: 53rem) and (hover: hover) and (pointer: fine)';
const mobileNotebookQuery = '(max-width: 53rem) and (prefers-reduced-motion: no-preference), (max-width: 62rem) and (orientation: landscape) and (pointer: coarse) and (prefers-reduced-motion: no-preference)';
const tallestPreviewAspect = 1280 / Math.max(800, ...featured.map((project) => project.coverHeight ?? 800));

function projectUrl(project) {
  return `/projects/${encodeURIComponent(project.slug)}`;
}

function StoryPreview({ activeIndex }) {
  const [status, setStatus] = useState({});
  const [{ shown, previous }, setDisplay] = useState({ shown: activeIndex, previous: null });
  const project = featured[shown];

  useEffect(() => {
    if (!status[activeIndex]) return;
    setDisplay((display) => display.shown === activeIndex ? display : { shown: activeIndex, previous: display.shown });
  }, [activeIndex, status]);

  function markCover(index, value) {
    setStatus((current) => current[index] === value ? current : { ...current, [index]: value });
  }

  return (
    <div className="work-story__stage" style={{ '--story-preview-aspect': tallestPreviewAspect }} data-project={project.slug} data-direction={previous === null ? undefined : shown < previous ? 'backward' : 'forward'}>
      <a className="work-story__link" href={projectUrl(project)} tabIndex={-1}
        aria-label={`Read more about ${project.title}`}>
        <div className="work-story__frame" data-status={status[shown] ?? 'loading'}>
          {featured.map((item, index) => {
            const state = status[index] ?? 'loading';
            return (
              <div className="work-story__slide" key={item.slug}
                style={{ '--story-preview-image': 'url("' + (item.coverSrc ?? '/images/projects/' + item.slug + '-480.webp') + '")' }}
                data-active={index === shown} data-previous={index === previous}
                data-status={state} aria-hidden={index !== shown}>
                <BrowserPreview project={item} className="work-preview-window">
                  <ProjectCover project={item} sizes="46vw"
                    onLoad={({ currentTarget }) => {
                      const ready = () => markCover(index, 'ready');
                      if (currentTarget.decode) currentTarget.decode().then(ready, ready);
                      else ready();
                    }}
                    onError={() => markCover(index, 'unavailable')} />
                  {state !== 'ready' && (
                    <span className="work-story__loading" aria-hidden="true">
                      {state === 'loading' ? 'Loading preview.' : 'Preview unavailable'}
                    </span>
                  )}
                </BrowserPreview>
                <div className="work-story__caption">
                  <span className="work-story__label">{item.title} <ArrowRight size={16} aria-hidden="true" /></span>
                </div>
              </div>
            );
          })}
        </div>
      </a>
    </div>
  );
}


// A project selection changes the action links, not the printed cover or sheets.
const NotebookArtwork = memo(function NotebookArtwork() {
  return (
    <div className="work-story__notebook" aria-hidden="true">
      <div className="work-story__notebook-cover">
        <div className="work-story__notebook-cover-front">
          <div className="work-story__notebook-embroidery" aria-hidden="true">
            <span className="work-story__notebook-stitch work-story__notebook-stitch--halo"><HaloStitch /></span>
            <span className="work-story__notebook-stitch work-story__notebook-stitch--guide"><GuideStitch /></span>
            <span className="work-story__notebook-stitch work-story__notebook-stitch--knight"><KnightStitch /></span>
            <span className="work-story__notebook-stitch work-story__notebook-stitch--market"><MarketStitch /></span>
          </div>
          <PixelHeadingText text="Highlighted Projects" className="work-story__notebook-cover-title" />
        </div>
        <div className="work-story__notebook-cover-back" />
      </div>
      {featured.map((item, index) => (
        <div key={item.slug} className="work-story__notebook-page"
          data-project={item.slug} data-page={index === 0 ? 'base' : 'hidden'}>
          <div className="work-story__notebook-front">
            <PixelHeadingText text="Highlights" className="work-story__notebook-kicker" />
            <h3 className="work-story__notebook-title"><PixelHeadingText text={item.title} /></h3>
          </div>
          <div className="work-story__notebook-back" />
        </div>
      ))}
    </div>
  );
});

function HighlightNotebook({ activeIndex, chapters }) {
  const project = featured[activeIndex];
  const reel = useRef(null);

  useLayoutEffect(() => {
    const root = reel.current;
    const story = root?.closest('.work-story');
    const intro = chapters.current?.querySelector('.work-story__intro-runway');
    const markers = [...(chapters.current?.querySelectorAll('[data-chapter]') ?? [])];
    const pages = [...(root?.querySelectorAll('.work-story__notebook-page') ?? [])];
    if (!root || !story || !intro || markers.length < 2 || pages.length !== markers.length) return undefined;
    let frame = 0;
    let landmarks;
    let disposed = false;
    let previousIntroPhase;
    let previousPosition = '';
    let previousProgress = -1;
    let previousIntro = '';
    let previousOffstage;
    const clamp = (value) => Math.min(1, Math.max(0, value));
    const smooth = (value) => value * value * (3 - 2 * value);

    // Keep document landmarks in a read-only pass. A normal wheel frame
    // uses scrollY and cached numbers, not layout reads from animated elements.
    function measureLayout(scrollY) {
      const height = window.innerHeight;
      const lead = intro.getBoundingClientRect();
      const storyBounds = story.getBoundingClientRect();
      const introLine = Math.max(92, Math.round(height * 0.17));
      const readingLine = Math.round(height * 0.44);

      return {
        introStart: scrollY + lead.top - introLine,
        introSpan: lead.height,
        centerShift: (story.clientWidth - root.offsetWidth) / 2,
        sceneStart: scrollY + storyBounds.top - height,
        sceneEnd: scrollY + storyBounds.bottom,
        boundaries: markers.slice(1).map((marker) => scrollY + marker.getBoundingClientRect().top - readingLine),
        turnRange: height * 0.575,
      };
    }

    function paintPage() {
      frame = 0;
      const scrollY = window.scrollY;
      const layout = (landmarks ??= measureLayout(scrollY));
      const offstage = scrollY <= layout.sceneStart || scrollY >= layout.sceneEnd;
      if (offstage === previousOffstage && offstage) return;
      const openDistance = scrollY - layout.introStart;
      // Account for scroll positions rounded to a physical pixel at either end.
      const introProgress = layout.introSpan <= 0 || openDistance >= layout.introSpan - 0.75 ? 1
        : openDistance <= 0.75 ? 0 : clamp(openDistance / layout.introSpan);
      const introShift = layout.centerShift * (1 - smooth(introProgress));
      const arrival = smooth(clamp((introProgress - 0.24) / 0.76));
      const { boundaries, turnRange } = layout;
      let basePage = 0;
      let turningPage = -1;
      let progress = 0;

      for (let index = 0; index < boundaries.length; index += 1) {
        const edge = boundaries[index];
        if (scrollY <= edge - turnRange) break;
        if (turnRange > 0 && scrollY < edge + turnRange) {
          basePage = index + 1;
          turningPage = index;
          progress = (scrollY - edge + turnRange) / (turnRange * 2);
          break;
        }
        basePage = index + 1;
      }

      if (offstage !== previousOffstage) {
        story.dataset.sceneOffstage = String(offstage);
        previousOffstage = offstage;
      }

      const introPosition = introProgress.toFixed(4) + ':' + introShift.toFixed(2);
      if (introPosition !== previousIntro) {
        const phase = introProgress === 0 ? 'closed' : introProgress === 1 ? 'open' : 'opening';
        if (phase !== previousIntroPhase) {
          story.dataset.introPhase = phase;
          previousIntroPhase = phase;
        }
        story.style.setProperty('--notebook-intro-progress', introProgress.toFixed(4));
        story.style.setProperty('--notebook-intro-angle', (-180 * introProgress).toFixed(2) + 'deg');
        story.style.setProperty('--notebook-intro-shift', introShift.toFixed(2) + 'px');
        story.style.setProperty('--notebook-preview-arrival', arrival.toFixed(4));
        previousIntro = introPosition;
      }

      const position = basePage + ':' + turningPage;
      if (position !== previousPosition) {
        pages.forEach((page, index) => {
          page.dataset.page = index === basePage ? 'base' : index === turningPage ? 'turning' : 'hidden';
        });
        root.dataset.notebookPhase = turningPage < 0 ? 'rest' : 'turn';
        previousPosition = position;
      }
      if (progress !== previousProgress) {
        root.style.setProperty('--notebook-progress', progress.toFixed(4));
        root.style.setProperty('--notebook-angle', (-180 * progress).toFixed(2) + 'deg');
        root.style.setProperty('--notebook-curl', Math.sin(progress * Math.PI).toFixed(4));
        previousProgress = progress;
      }
    }

    function queuePaint() {
      if (!frame) frame = window.requestAnimationFrame(paintPage);
    }

    function invalidateLayout() {
      landmarks = undefined;
      queuePaint();
    }

    paintPage();
    window.addEventListener('scroll', queuePaint, { passive: true });
    window.addEventListener('resize', invalidateLayout, { passive: true });
    window.addEventListener('pageshow', invalidateLayout);
    const observer = 'ResizeObserver' in window ? new ResizeObserver(invalidateLayout) : null;
    // The story's offset also changes when preceding content or the header grows.
    const home = story.closest('.home-story');
    const hero = home?.querySelector('.hero');
    const header = document.querySelector('.site-header');
    [intro, story, root, home, hero, header, ...markers].filter(Boolean).forEach((element) => observer?.observe(element));
    document.fonts?.ready.then(() => { if (!disposed) invalidateLayout(); });
    return () => {
      disposed = true;
      window.removeEventListener('scroll', queuePaint);
      window.removeEventListener('resize', invalidateLayout);
      window.removeEventListener('pageshow', invalidateLayout);
      observer?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
      delete story.dataset.introPhase;
      delete story.dataset.sceneOffstage;
      ['--notebook-intro-progress', '--notebook-intro-angle', '--notebook-intro-shift', '--notebook-preview-arrival']
        .forEach((property) => story.style.removeProperty(property));
    };
  }, [chapters]);

  return (
    <div className="work-story__reel" ref={reel}>
      <NotebookArtwork />
      <ul className="work-story__reel-links work-card__links">
        <li><a className="work-card__label" tabIndex={-1} href={projectUrl(project)} aria-label={`Read more about ${project.title}`}>
          Read more <ArrowUpRight size={16} aria-hidden="true" />
        </a></li>
        {project.links?.demo && (
          <li><a tabIndex={-1} href={project.links.demo} target="_blank" rel="noopener noreferrer"
            aria-label={`Open ${project.title} live demo in a new tab`}>Live demo <ArrowUpRight size={16} aria-hidden="true" /></a></li>
        )}
      </ul>
      <a className="work-story__jump" href="#more-projects">
        Jump to more projects <ArrowRight size={14} aria-hidden="true" />
      </a>
    </div>
  );
}

const ProjectArchive = memo(function ProjectArchive() {
  const [staticArchive, setStaticArchive] = useState(() => window.matchMedia(archiveDesktopQuery).matches);

  useEffect(() => {
    const layout = window.matchMedia(archiveDesktopQuery);
    const syncLayout = () => setStaticArchive(layout.matches);
    layout.addEventListener('change', syncLayout);
    syncLayout();
    return () => layout.removeEventListener('change', syncLayout);
  }, []);

  const cards = (
    <ul className="project-archive__grid">
      {archive.map((project) => (
        <li key={project.slug}>
          <article className="project-archive__card" data-project={project.slug}>
            <a className="project-archive__cover" href={projectUrl(project)}>
              <div className="project-archive__visual">
                <BrowserPreview project={project}>
                  <ProjectCover project={project} sizes="(max-width: 46rem) 88vw, (max-width: 70rem) 43vw, 27vw" />
                </BrowserPreview>
              </div>
              <div className="project-archive__body">
                <strong>{project.title}</strong>
              </div>
            </a>
            <div className="project-archive__links">
              {project.links?.demo && <a href={project.links.demo} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.title} preview in a new tab`}>Preview <ArrowUpRight size={15} aria-hidden="true" /></a>}
              {project.links?.repo && <a href={project.links.repo} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.title} source code in a new tab`}>Source <ArrowUpRight size={15} aria-hidden="true" /></a>}
            </div>
          </article>
        </li>
      ))}
    </ul>
  );

  return staticArchive ? (
    <section className="project-archive" aria-labelledby="more-projects">
      <h3 id="more-projects" className="project-archive__heading" tabIndex={-1}>More projects</h3>
      {cards}
    </section>
  ) : (
    <details className="project-archive">
      <summary id="more-projects" className="project-archive__heading">
        <span>More projects</span>
        <span className="project-archive__toggle" aria-hidden="true"><ChevronDown size={20} /></span>
      </summary>
      {cards}
    </details>
  );
});

function MobileNotebook() {
  const [scene, setScene] = useState({ front: 0, back: -1, page: 0 });
  const runway = useRef(null);
  const stage = useRef(null);
  const track = useRef(null);
  const start = useRef(null);
  const title = useRef(null);
  const focusPage = useRef(null);
  const navigation = useRef(null);
  const project = featured[scene.page - 1];

  useLayoutEffect(() => {
    const book = stage.current;
    const rail = track.current;
    let frame = 0;
    let layout;
    let lastScene = '0:-1:0';
    let lastTurn = '';

    function measure() {
      const header = document.querySelector('.site-header')?.offsetHeight ?? 0;
      const available = window.innerHeight - header;
      const inset = Math.max(8, Math.round((available - book.offsetHeight) / 2));
      const top = header + inset;
      book.style.setProperty('--notebook-pin-top', top + 'px');
      const scrollTop = window.scrollY;
      const stickyStart = runway.current.getBoundingClientRect().top + scrollTop - top;
      const section = book.closest('#projects');
      const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const sectionStart = section.getBoundingClientRect().top + scrollTop - scrollPadding;
      // A Work jump must show the unturned cover even when the book is already centered.
      return {
        origin: Math.max(stickyStart, sectionStart),
        step: rail.offsetHeight / (featured.length + 0.55),
      };
    }

    function paint() {
      frame = 0;
      const { origin, step } = (layout ??= measure());
      if (!step) return;
      const offset = Math.max(0, Math.min(featured.length, (window.scrollY - origin) / step));
      const index = Math.floor(offset);
      const phase = index === featured.length ? 0 : Math.min(1, Math.max(0, (offset - index - 0.10) / 0.68));
      const front = phase === 1 ? index + 1 : index;
      const back = phase > 0 && phase < 1 ? index + 1 : -1;
      const page = phase >= 0.57 ? index + 1 : index;
      const sceneKey = front + ':' + back + ':' + page;

      if (lastScene !== sceneKey) {
        setScene({ front, back, page });
        lastScene = sceneKey;
      }

      const turn = (back < 0 ? 0 : phase).toFixed(3);
      if (lastTurn !== turn) {
        book.style.setProperty('--mobile-turn-angle', (-178 * Number(turn)).toFixed(2) + 'deg');
        book.style.setProperty('--mobile-fold-shadow', (Math.sin(Number(turn) * Math.PI) * 0.24).toFixed(3));
        lastTurn = turn;
      }
    }

    function queue() {
      if (!frame) frame = window.requestAnimationFrame(paint);
    }
    function invalidate() {
      layout = undefined;
      queue();
    }

    navigation.current = (page) => {
      const { origin, step } = (layout ??= measure());
      const target = origin + step * (page === 0 ? 0.03 : page - 0.11);
      window.scrollTo({ top: target, behavior: 'smooth' });
    };

    paint();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', invalidate, { passive: true });
    window.addEventListener('pageshow', invalidate);
    const observer = 'ResizeObserver' in window ? new ResizeObserver(invalidate) : null;
    [book, rail, runway.current.closest('.home-story'), document.querySelector('.site-header')]
      .filter(Boolean).forEach((element) => observer?.observe(element));
    return () => {
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', invalidate);
      window.removeEventListener('pageshow', invalidate);
      observer?.disconnect();
      navigation.current = null;
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useLayoutEffect(() => {
    if (focusPage.current !== scene.page) return;
    focusPage.current = null;
    title.current?.focus({ preventScroll: true });
  }, [scene.page]);

  function advance(step, focusHeading = false) {
    const next = Math.max(0, Math.min(featured.length, scene.page + step));
    if (next === scene.page) return;
    focusPage.current = focusHeading ? next : null;
    navigation.current?.(next);
  }

  function face(index) {
    if (index === scene.front) return scene.back < 0 ? 'rest' : 'turning';
    return index === scene.back ? 'underneath' : 'hidden';
  }

  return (
    <div className="mobile-notebook__runway" ref={runway}>
      <div className="mobile-notebook" ref={stage} role="group" aria-label="Highlighted projects notebook">
        <div id="mobile-notebook-page" className="mobile-notebook__page" data-page={project ? 'project' : 'cover'}
          data-project={project?.slug}
          onTouchStart={(event) => {
            const touch = event.touches.length === 1 ? event.touches[0] : null;
            start.current = touch ? [touch.clientX, touch.clientY] : null;
          }}
          onTouchCancel={() => { start.current = null; }}
          onTouchEnd={(event) => {
            const origin = start.current;
            start.current = null;
            if (!origin || event.changedTouches.length !== 1) return;
            const { clientX, clientY } = event.changedTouches[0];
            const dx = clientX - origin[0];
            if (Math.abs(dx) >= 48 && Math.abs(dx) > 1.35 * Math.abs(clientY - origin[1])) {
              advance(dx < 0 ? 1 : -1);
            }
          }}>
          <div className="mobile-notebook__face mobile-notebook__cover" data-face={face(0)} inert={scene.page !== 0 ? '' : undefined}>
            <div className="mobile-notebook__embroidery" aria-hidden="true">
              <span className="mobile-notebook__stitch" data-motif="halo"><HaloStitch /></span>
              <span className="mobile-notebook__stitch" data-motif="guide"><GuideStitch /></span>
              <span className="mobile-notebook__stitch" data-motif="knight"><KnightStitch /></span>
              <span className="mobile-notebook__stitch" data-motif="market"><MarketStitch /></span>
            </div>
            <h3 ref={scene.page === 0 ? title : undefined} tabIndex={-1} className="mobile-notebook__title">
              <PixelHeadingText text="Highlighted Projects" />
            </h3>
          </div>
          {featured.map((item, index) => {
            const number = index + 1;
            const active = number === scene.page;
            return (
              <div key={item.slug} className="mobile-notebook__face mobile-notebook__leaf"
                data-face={face(number)} data-project={item.slug} inert={!active ? '' : undefined}>
                <h3 ref={active ? title : undefined} tabIndex={-1} className="mobile-notebook__title">
                  <PixelHeadingText text={item.title} />
                </h3>
                <div className="mobile-notebook__preview">
                  <BrowserPreview project={item}>
                    <ProjectCover project={item} sizes="(max-width: 53rem) 86vw, 33rem" />
                  </BrowserPreview>
                </div>
                <ul className="mobile-notebook__actions">
                  <li><a href={projectUrl(item)} aria-label={`Read more about ${item.title}`}>
                    Read more <ArrowUpRight size={16} aria-hidden="true" />
                  </a></li>
                  {item.links?.demo && (
                    <li><a href={item.links.demo} target="_blank" rel="noopener noreferrer"
                      aria-label={`Open ${item.title} live demo in a new tab`}>
                      Live demo <ArrowUpRight size={16} aria-hidden="true" />
                    </a></li>
                  )}
                </ul>
              </div>
            );
          })}
        </div>
        <div className="mobile-notebook__controls">
          <button type="button" aria-controls="mobile-notebook-page" aria-disabled={!project}
            aria-label="Previous page" onClick={() => advance(-1)}>
            <ArrowLeft size={16} aria-hidden="true" /> Previous
          </button>
          <p className="mobile-notebook__status" role="status">
            <span className="sr-only">{project ? `Page ${scene.page} of ${featured.length}: ${project.title}` : 'Notebook cover'}</span>
            {project && (
              <span className="mobile-notebook__dots" aria-hidden="true">
                {featured.map((item, index) => <i key={item.slug} className="mobile-notebook__dot" data-current={index + 1 === scene.page} />)}
              </span>
            )}
          </p>
          <button type="button" aria-controls="mobile-notebook-page" aria-disabled={scene.page === featured.length}
            aria-label={project ? 'Next page' : undefined} onClick={(event) => advance(1, !project && event.detail === 0)}>
            {project ? 'Next' : 'Open notebook'} <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="mobile-notebook__track" ref={track} aria-hidden="true" style={{ '--notebook-pages': featured.length }} />
    </div>
  );
}

export default function FeaturedProjects() {
  const chapters = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [wideStory, setWideStory] = useState(false);
  const [mobileNotebook, setMobileNotebook] = useState(() => window.matchMedia(mobileNotebookQuery).matches);

  useEffect(() => {
    const media = window.matchMedia(mobileNotebookQuery);
    const update = () => setMobileNotebook(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);


  useEffect(() => {
    if (mobileNotebook) {
      setWideStory(false);
      setActiveIndex(0);
      return undefined;
    }
    const layout = window.matchMedia('(min-width: 61rem) and (min-height: 40rem) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let observer;

    function syncLayout() {
      observer?.disconnect();
      if (!('IntersectionObserver' in window)) return;
      setWideStory(layout.matches);
      const readingLine = Math.round(window.innerHeight * 0.44);
      const below = Math.max(0, window.innerHeight - readingLine - 2);
      observer = new IntersectionObserver((entries) => {
        const entered = entries.find((entry) => entry.isIntersecting);
        if (entered) setActiveIndex(Number(entered.target.dataset.chapter));
      }, { rootMargin: `-${readingLine}px 0px -${below}px 0px` });
      chapters.current?.querySelectorAll('[data-chapter]').forEach((chapter) => observer.observe(chapter));
    }

    layout.addEventListener('change', syncLayout);
    window.addEventListener('resize', syncLayout, { passive: true });
    syncLayout();
    return () => {
      layout.removeEventListener('change', syncLayout);
      window.removeEventListener('resize', syncLayout);
      observer?.disconnect();
    };
  }, [mobileNotebook]);

  return (
    <section id="projects" className="home-projects" aria-labelledby="projects-title">
      <div className="container wrap">
        <div className="home-projects__heading">
          <h2 id="projects-title"><PixelHeadingText text="Highlights" className="section-title-text" /></h2>
        </div>

        {mobileNotebook ? <MobileNotebook /> : (
          <div className="work-story" data-sticky={wideStory}>
            <div className="work-story__left">
              {wideStory && <HighlightNotebook activeIndex={activeIndex} chapters={chapters} />}
              <div className="home-projects__grid" ref={chapters}>
                {wideStory && <div className="work-story__intro-runway" aria-hidden="true" />}
                {featured.map((project, index) => (
                  <article className="work-card" key={project.slug} data-project={project.slug}
                    data-chapter={index} data-current={index === activeIndex}>
                    {!wideStory && (
                      <div className="work-card__visual">
                        <BrowserPreview project={project} className="work-preview-window">
                          <ProjectCover project={project} sizes="(max-width: 46rem) 76vw, 51vw" />
                        </BrowserPreview>
                      </div>
                    )}
                    <div className={wideStory ? "work-card__body work-card__body--fallback" : "work-card__body"}>
                      <h3><a className="work-card__case" href={projectUrl(project)} aria-label={`Read more about ${project.title}`}><span>{project.title}</span></a></h3>
                      <ul className="work-card__links">
                        <li aria-hidden="true"><span className="work-card__label">Read more <ArrowUpRight size={16} aria-hidden="true" /></span></li>
                        {project.links?.demo && (
                          <li><a href={project.links.demo} target="_blank" rel="noopener noreferrer"
                            aria-label={`Open ${project.title} live demo in a new tab`}>Live demo <ArrowUpRight size={16} aria-hidden="true" /></a></li>
                        )}
                      </ul>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {wideStory && featured.length > 0 && <StoryPreview activeIndex={activeIndex} />}
          </div>
        )}

        {archive.length > 0 && <ProjectArchive />}
      </div>
    </section>
  );
}
