import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import { projects } from '../../data/projects.js';
import ProjectCover from './ProjectCover.jsx';
import BrowserPreview from './BrowserPreview.jsx';
import { PixelHeadingText } from '../sections/PixelTitle.jsx';

const featured = projects.filter((project) => project.featured && project.coverAlt);
const archive = projects.filter((project) => !featured.includes(project));
const archiveDesktopQuery = '(min-width: 53rem) and (hover: hover) and (pointer: fine)';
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
        aria-label={`Open ${project.title} case study`}>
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


function HighlightNotebook({ activeIndex, chapters }) {
  const project = featured[activeIndex];
  const reel = useRef(null);

  useLayoutEffect(() => {
    const root = reel.current;
    const markers = [...(chapters.current?.querySelectorAll('[data-chapter]') ?? [])];
    const pages = [...(root?.querySelectorAll('.work-story__notebook-page') ?? [])];
    if (!root || markers.length < 2 || pages.length !== markers.length) return undefined;
    let frame = 0;
    let previousPosition = '';
    let previousProgress = -1;

    function paintPage() {
      frame = 0;
      const readingLine = Math.round(window.innerHeight * 0.44);
      const bounds = markers.map((marker) => marker.getBoundingClientRect());
      let basePage = 0;
      let turningPage = -1;
      let progress = 0;

      for (let index = 1; index < bounds.length; index += 1) {
        const edge = bounds[index].top;
        const turnRange = Math.min(150, Math.min(bounds[index - 1].height, bounds[index].height) * 0.32);
        if (readingLine <= edge - turnRange) break;
        if (turnRange > 0 && readingLine < edge + turnRange) {
          basePage = index;
          turningPage = index - 1;
          progress = (readingLine - edge + turnRange) / (turnRange * 2);
          break;
        }
        basePage = index;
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

    paintPage();
    window.addEventListener('scroll', queuePaint, { passive: true });
    window.addEventListener('resize', queuePaint, { passive: true });
    const observer = 'ResizeObserver' in window ? new ResizeObserver(queuePaint) : null;
    markers.forEach((marker) => observer?.observe(marker));
    return () => {
      window.removeEventListener('scroll', queuePaint);
      window.removeEventListener('resize', queuePaint);
      observer?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [chapters]);

  return (
    <div className="work-story__reel" ref={reel}>
      <div className="work-story__notebook" aria-hidden="true">
        {featured.map((item, index) => (
          <div key={item.slug} className="work-story__notebook-page"
            data-project={item.slug} data-page={index === 0 ? 'base' : 'hidden'}>
            <div className="work-story__notebook-front">
              <PixelHeadingText text="Highlights" className="work-story__notebook-kicker" />
              <h3 className="work-story__notebook-title">{item.title}</h3>
            </div>
            <div className="work-story__notebook-back" />
          </div>
        ))}
      </div>
      <ul className="work-story__reel-links work-card__links">
        <li><a className="work-card__label" tabIndex={-1} href={projectUrl(project)} aria-label={`Read ${project.title} case study`}>
          Case study <ArrowUpRight size={16} aria-hidden="true" />
        </a></li>
        {project.links?.demo && (
          <li><a tabIndex={-1} href={project.links.demo} target="_blank" rel="noopener noreferrer"
            aria-label={`Open ${project.title} live demo in a new tab`}>Live demo <ArrowUpRight size={16} aria-hidden="true" /></a></li>
        )}
      </ul>
    </div>
  );
}

function ProjectArchive() {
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
    <section className="project-archive" aria-labelledby="project-archive-title">
      <h3 id="project-archive-title" className="project-archive__heading">More projects</h3>
      {cards}
    </section>
  ) : (
    <details className="project-archive" open>
      <summary className="project-archive__heading">
        <span>More projects</span>
        <span className="project-archive__toggle" aria-hidden="true"><ChevronDown size={20} /></span>
      </summary>
      {cards}
    </details>
  );
}

export default function FeaturedProjects() {
  const chapters = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [wideStory, setWideStory] = useState(false);

  useEffect(() => {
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
  }, []);

  return (
    <section id="projects" className="home-projects" aria-labelledby="projects-title">
      <div className="container wrap">
        <div className="home-projects__heading">
          <h2 id="projects-title"><PixelHeadingText text="Highlights" className="section-title-text" /></h2>
        </div>

        <div className="work-story" data-sticky={wideStory}>
          <div className="work-story__left">
            {wideStory && <HighlightNotebook activeIndex={activeIndex} chapters={chapters} />}
            <div className="home-projects__grid" ref={chapters}>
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
                    <h3><a className="work-card__case" href={projectUrl(project)} aria-label={`Read ${project.title} case study`}><span>{project.title}</span></a></h3>
                    <ul className="work-card__links">
                      <li aria-hidden="true"><span className="work-card__label">Case study <ArrowUpRight size={16} aria-hidden="true" /></span></li>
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

        {archive.length > 0 && <ProjectArchive />}
      </div>
    </section>
  );
}
