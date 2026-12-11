import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import { projects } from '../../data/projects.js';
import ProjectCover from './ProjectCover.jsx';

const featured = projects.filter((project) => project.featured && project.coverAlt);
const archive = projects.filter((project) => !featured.includes(project));
const count = (number) => String(number).padStart(2, '0');

function projectUrl(project) {
  return `/projects/${encodeURIComponent(project.slug)}`;
}

function PreviewWindow({ children }) {
  return (
    <div className="work-preview-window">
      <div className="work-preview-window__bar" aria-hidden="true">
        <i /><i /><i />
      </div>
      {children}
    </div>
  );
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
    <div className="work-story__stage" data-project={project.slug} data-direction={previous === null ? undefined : shown < previous ? 'backward' : 'forward'}>
      <a className="work-story__link" href={projectUrl(project)} tabIndex={-1}
        aria-label={`Open ${project.title} case study`}>
        <div className="work-story__frame" data-status={status[shown] ?? 'loading'}>
          <PreviewWindow>
            <div className="work-preview-window__viewport">
              {featured.map((item, index) => {
                const state = status[index] ?? 'loading';
                return (
                  <div className="work-story__slide" key={item.slug}
                    data-active={index === shown} data-previous={index === previous}
                    data-status={state} aria-hidden={index !== shown}>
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
                  </div>
                );
              })}
            </div>
          </PreviewWindow>
        </div>
        <div className="work-story__caption">
          <span className="work-story__label">{project.title} <ArrowRight size={16} aria-hidden="true" /></span>
          <span className="work-story__progress" aria-label={`Project ${shown + 1} of ${featured.length}`}>
            {featured.map((item, index) => (
              <i key={item.slug} data-current={shown === index} aria-hidden="true" />
            ))}
            {count(shown + 1)} / {count(featured.length)}
          </span>
        </div>
      </a>
    </div>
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
          <h2 id="projects-title">Selected work</h2>
          <p>What I built and how it works, from AI model routing to onboarding in an unfamiliar codebase.</p>
        </div>

        <div className="work-story" data-sticky={wideStory}>
          <div className="home-projects__grid" ref={chapters}>
            {featured.map((project, index) => (
              <article className="work-card" key={project.slug} data-project={project.slug}
                data-chapter={index} data-current={index === activeIndex}>
                {!wideStory && (
                  <div className="work-card__visual">
                    <PreviewWindow>
                      <ProjectCover project={project} sizes="(max-width: 46rem) 76vw, 51vw" />
                    </PreviewWindow>
                  </div>
                )}
                <div className="work-card__body">
                  <div className="work-card__chapter">
                    <span>{count(index + 1)} / {count(featured.length)}</span>
                    <span>{project.technologies.slice(0, 2).join(' · ')}</span>
                  </div>
                  <h3><a className="work-card__case" href={projectUrl(project)} aria-label={`Read ${project.title} case study`}><span>{project.title}</span></a></h3>
                  <p className="work-card__subtitle">{project.subtitle}</p>
                  {project.features?.[0] && <p>{project.features[0].plain}</p>}
                  <ul className="work-card__links">
                    <li aria-hidden="true"><span className="work-card__label">Case study <ArrowRight size={16} /></span></li>
                    {project.links?.demo && (
                      <li><a href={project.links.demo} target="_blank" rel="noopener noreferrer"
                        aria-label={`Open ${project.title} live demo in a new tab`}>Live demo <ArrowUpRight size={16} aria-hidden="true" /></a></li>
                    )}
                  </ul>
                </div>
              </article>
            ))}
          </div>

          {wideStory && featured.length > 0 && <StoryPreview activeIndex={activeIndex} />}
        </div>

        {archive.length > 0 && (
          <details className="project-archive" open>
            <summary>
              <span>More projects</span>
              <span className="project-archive__toggle">{archive.length} more to explore <ChevronDown size={20} aria-hidden="true" /></span>
            </summary>
            <ul className="project-archive__grid">
              {archive.map((project) => (
                <li key={project.slug}>
                  <article className="project-archive__card" data-project={project.slug}>
                    <a className="project-archive__cover" href={projectUrl(project)}>
                      <div className="project-archive__visual">
                        <ProjectCover project={project} sizes="(max-width: 46rem) 88vw, (max-width: 70rem) 43vw, 27vw" />
                      </div>
                      <div className="project-archive__body">
                        <div className="project-archive__meta"><span>{project.status ?? 'Project'}</span><ArrowRight size={16} aria-hidden="true" /></div>
                        <strong>{project.title}</strong>
                        <span>{project.subtitle}</span>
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
          </details>
        )}
      </div>
    </section>
  );
}
