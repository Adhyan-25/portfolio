import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import { archiveProjects as archive, featuredPreviewProjects as featured } from '../../data/projects.js';
import ProjectCover from './ProjectCover.jsx';
import BrowserPreview from './BrowserPreview.jsx';
import { NotebookInk, useNotebookInk } from './NotebookInk.jsx';
import { PixelHeadingText } from '../sections/PixelTitle.jsx';
import HaloStitch from './notebookEmbroidery/HaloStitch.jsx';
import KnightStitch from './notebookEmbroidery/KnightStitch.jsx';
import MarketStitch from './notebookEmbroidery/MarketStitch.jsx';
import GuideStitch from './notebookEmbroidery/GuideStitch.jsx';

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


// Only motifs configured on the current featured projects appear on the cover.
const notebookStitches = { halo: HaloStitch, knight: KnightStitch, market: MarketStitch, guide: GuideStitch };
const notebookMotifs = [...new Set(featured.map(({ notebookMotif }) => notebookMotif))]
  .filter((motif) => Object.hasOwn(notebookStitches, motif));

function NotebookEmbroidery({ mobile = false }) {
  if (!notebookMotifs.length) return null;
  return (
    <div aria-hidden="true" className={mobile ? 'mobile-notebook__embroidery' : 'work-story__notebook-embroidery'}>
      {notebookMotifs.map((motif) => {
        const Stitch = notebookStitches[motif];
        return mobile
          ? <span key={motif} className="mobile-notebook__stitch" data-motif={motif}><Stitch /></span>
          : <span key={motif} className={'work-story__notebook-stitch work-story__notebook-stitch--' + motif}><Stitch /></span>;
      })}
    </div>
  );
}

// A project selection changes the action links, not the printed cover or sheets.
const NotebookArtwork = memo(function NotebookArtwork() {
  const ink = useNotebookInk();
  return (
    <div ref={ink} className="work-story__notebook" aria-hidden="true">
      <div className="work-story__notebook-cover">
        <div className="work-story__notebook-cover-front">
          <NotebookEmbroidery />
          <PixelHeadingText text="Highlighted Projects" className="work-story__notebook-cover-title" />
          <NotebookInk />
        </div>
        <div className="work-story__notebook-cover-back">
          <NotebookInk />
        </div>
      </div>
      {featured.map((item, index) => (
        <div key={item.slug} className="work-story__notebook-page"
          data-project={item.slug} data-page={index === 0 ? 'base' : 'hidden'}>
          <div className="work-story__notebook-front">
            <PixelHeadingText text="Highlights" className="work-story__notebook-kicker" />
            <h3 className="work-story__notebook-title"><PixelHeadingText text={item.title} /></h3>
            <NotebookInk />
          </div>
          <div className="work-story__notebook-back">
            <NotebookInk />
          </div>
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
    if (!root || !story || !intro || !markers.length || pages.length !== markers.length) return undefined;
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
    </div>
  );
}

const ProjectArchive = memo(function ProjectArchive() {
  const [staticArchive, setStaticArchive] = useState(() => window.matchMedia(archiveDesktopQuery).matches);
  const archiveSection = useRef(null);

  useEffect(() => {
    const layout = window.matchMedia(archiveDesktopQuery);
    const syncLayout = () => setStaticArchive(layout.matches);
    layout.addEventListener('change', syncLayout);
    syncLayout();
    return () => layout.removeEventListener('change', syncLayout);
  }, []);

  useEffect(() => {
    const section = archiveSection.current;
    if (!staticArchive || !section || !('IntersectionObserver' in window)) return undefined;
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const items = section.querySelectorAll('.project-archive__grid > li');
    let observer;

    function syncMotion() {
      observer?.disconnect();
      delete section.dataset.pairedArrival;
      items.forEach((item) => { delete item.dataset.archiveArrived; });
      if (!motion.matches) return;
      section.dataset.pairedArrival = '';
      // Observe the untransformed grid slots and let each pair settle once its
      // preview is substantially on screen, independent of wheel speed.
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.intersectionRatio >= 0.3) entry.target.dataset.archiveArrived = '';
          else if (!entry.isIntersecting && entry.boundingClientRect.top >= (entry.rootBounds?.bottom ?? window.innerHeight)) delete entry.target.dataset.archiveArrived;
        }
      }, { threshold: [0, 0.3], rootMargin: '0px 0px -1px' });
      items.forEach((item) => observer.observe(item));
    }

    syncMotion();
    motion.addEventListener('change', syncMotion);
    return () => {
      motion.removeEventListener('change', syncMotion);
      observer?.disconnect();
      delete section.dataset.pairedArrival;
      items.forEach((item) => { delete item.dataset.archiveArrived; });
    };
  }, [staticArchive]);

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
    <section ref={archiveSection} className="project-archive" aria-labelledby="more-projects">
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

function paintMobileNotebookTurn(book, turn) {
  book.style.setProperty('--mobile-turn-angle', (-178 * Number(turn)).toFixed(2) + 'deg');
  book.style.setProperty('--mobile-fold-shadow', (Math.sin(Number(turn) * Math.PI) * 0.24).toFixed(3));
}

function MobileNotebook() {
  const [scene, setScene] = useState({ front: 0, back: -1, page: 0, turn: '0.000' });
  const runway = useRef(null);
  const stage = useRef(null);
  const track = useRef(null);
  const committedScene = useRef(scene);
  const latestTurn = useRef(null);
  const project = featured[scene.page - 1];

  useLayoutEffect(() => {
    committedScene.current = scene;
    const latest = latestTurn.current;
    paintMobileNotebookTurn(stage.current, latest?.scene === scene ? latest.turn : scene.turn);
  }, [scene]);

  useLayoutEffect(() => {
    const book = stage.current;
    const rail = track.current;
    let frame = 0;
    let layout;
    let nextScene = committedScene.current;

    function measure() {
      const height = book.offsetHeight + 'px';
      if (book.style.getPropertyValue('--notebook-box-height') !== height) {
        book.style.setProperty('--notebook-box-height', height);
      }
      const top = parseFloat(getComputedStyle(book).top) || 0;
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
      const phase = index === featured.length ? 0 : Math.min(1, Math.max(0, (offset - index - 0.22) / 0.46));
      const front = phase === 1 ? index + 1 : index;
      const back = phase > 0 && phase < 1 ? index + 1 : -1;
      const page = phase >= 0.57 ? index + 1 : index;
      const turn = (back < 0 ? 0 : phase).toFixed(3);
      if (nextScene.front !== front || nextScene.back !== back || nextScene.page !== page) {
        nextScene = { front, back, page, turn };
        // The angle must land with the new face attributes, before the browser paints.
        latestTurn.current = { scene: nextScene, turn };
        setScene(nextScene);
      } else if (latestTurn.current?.turn !== turn) {
        latestTurn.current = { scene: nextScene, turn };
        if (committedScene.current === nextScene) paintMobileNotebookTurn(book, turn);
      }
    }

    function queue() {
      if (!frame) frame = window.requestAnimationFrame(paint);
    }
    function invalidate() {
      layout = undefined;
      queue();
    }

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
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  function face(index) {
    if (index === scene.front) return scene.back < 0 ? 'rest' : 'turning';
    return index === scene.back ? 'underneath' : 'hidden';
  }

  return (
    <div className="mobile-notebook__runway" ref={runway}>
      <div className="mobile-notebook" ref={stage} role="group" aria-label="Highlighted projects notebook">
        <div id="mobile-notebook-page" className="mobile-notebook__page" data-page={project ? 'project' : 'cover'}
          data-project={project?.slug}>
          <div className="mobile-notebook__face mobile-notebook__cover" data-face={face(0)} inert={scene.page !== 0 ? '' : undefined}>
            <NotebookEmbroidery mobile />
            <h3 className="mobile-notebook__title">
              <PixelHeadingText text="Highlighted Projects" />
            </h3>
          </div>
          {featured.map((item, index) => {
            const number = index + 1;
            const active = number === scene.page;
            return (
              <div key={item.slug} className="mobile-notebook__face mobile-notebook__leaf"
                data-face={face(number)} data-project={item.slug} inert={!active ? '' : undefined}>
                <h3 className="mobile-notebook__title">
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

        {featured.length > 0 && (mobileNotebook ? <MobileNotebook /> : (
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
        ))}

        {archive.length > 0 && <ProjectArchive />}
      </div>
    </section>
  );
}
