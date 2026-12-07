import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { projects } from '../../data/projects.js';
import ProjectDetail from './ProjectDetail.jsx';
import ScrollReveal from './ScrollReveal.jsx';

function previewUrl(url, theme) {
  const preview = new URL(url);
  preview.searchParams.set('theme', theme);
  return preview.toString();
}

function ProjectPreview({ project, theme, requestId, transitioning }) {
  const origin = new URL(project.links.demo).origin;
  const [src] = useState(() => previewUrl(project.links.demo, theme));
  const screenRef = useRef(null);
  const frameRef = useRef(null);
  const latestRequest = useRef({ theme, requestId });
  const [frameReady, setFrameReady] = useState(false);
  const [childReady, setChildReady] = useState(false);
  const [loadRevision, setLoadRevision] = useState(0);
  const [appliedRequestId, setAppliedRequestId] = useState(null);
  latestRequest.current = { theme, requestId };

  useEffect(() => {
    const screen = screenRef.current;
    if (!screen) return undefined;

    const keepPortfolioStill = (event) => {
      if (event.cancelable) event.preventDefault();
    };
    screen.addEventListener('wheel', keepPortfolioStill, { passive: false });
    screen.addEventListener('touchmove', keepPortfolioStill, { passive: false });
    return () => {
      screen.removeEventListener('wheel', keepPortfolioStill);
      screen.removeEventListener('touchmove', keepPortfolioStill);
    };
  }, []);

  useEffect(() => {
    const handleMessage = (event) => {
      if (event.origin !== origin || event.source !== frameRef.current?.contentWindow) return;
      const message = event.data;
      if (message?.type === 'portfolio:theme-ready') {
        setChildReady(true);
        return;
      }
      const current = latestRequest.current;
      if (message?.type !== 'portfolio:theme-applied') return;
      if (message.requestId !== current.requestId || message.theme !== current.theme) return;
      setAppliedRequestId(message.requestId);
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [origin]);

  useEffect(() => {
    if (!frameReady || !childReady) return;
    setAppliedRequestId(null);
    frameRef.current?.contentWindow?.postMessage(
      { type: 'portfolio:set-theme', theme, requestId },
      origin,
    );
  }, [childReady, frameReady, loadRevision, origin, requestId, theme]);

  const applied = frameReady && appliedRequestId === requestId;
  const visible = applied && !transitioning;
  const loadingText = transitioning
    ? 'Switching preview theme…'
    : frameReady
      ? `Applying ${theme} theme…`
      : 'Loading live preview…';

  return (
    <div ref={screenRef} className="home-project__screen">
      <iframe
        ref={frameRef}
        className={`${applied ? 'is-loaded' : ''}${transitioning ? ' is-theme-transitioning' : ''}`}
        src={src}
        title={`${project.title} website preview`}
        loading="lazy"
        tabIndex={-1}
        sandbox="allow-scripts allow-same-origin allow-forms"
        onLoad={() => {
          setFrameReady(true);
          setLoadRevision((revision) => revision + 1);
        }}
      />
      <div className={`home-project__loading${visible ? ' is-ready' : ''}`} aria-hidden="true">
        <span className="home-project__load-line" />
        <span>{loadingText}</span>
      </div>
    </div>
  );
}

export default function FeaturedProjects({ theme, themeRequestId, themeTransitioning }) {
  const [expandedSlug, setExpandedSlug] = useState(null);
  const featured = projects.filter((project) => project.featured && project.links?.demo);

  if (!featured.length) return null;

  return (
    <section className="home-projects" aria-labelledby="home-projects-title">
      <div className="container">
        <ScrollReveal className="home-projects__heading">
          <div>
            <p className="section__prompt"><span className="section__sigil">$</span> open live demos</p>
            <h2 id="home-projects-title">Live projects</h2>
          </div>
          <a className="home-projects__all" href="#projects">Explore project details <ArrowUpRight size={15} aria-hidden="true" /></a>
        </ScrollReveal>
        <div className="home-projects__grid">
          {featured.map((project) => {
            const expanded = expandedSlug === project.slug;
            const detailId = `home-project-details-${project.slug}`;
            return (
              <ScrollReveal className="home-project-reveal" key={project.slug}>
              <div className="home-project">
                <a
                  className="home-project__demo-link"
                  href={project.links.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${project.title} live preview in a new tab`}
                  aria-describedby={`project-description-${project.slug}`}
                >
                  <div className="home-project__window" aria-hidden="true">
                    <div className="home-project__bar">
                      <span className="home-project__lights"><i /><i /><i /></span>
                      <span className="home-project__address">{new URL(project.links.demo).hostname}</span>
                      <ArrowUpRight size={14} />
                    </div>
                    <ProjectPreview
                      project={project}
                      theme={theme}
                      requestId={themeRequestId}
                      transitioning={themeTransitioning}
                    />
                  </div>
                  <span className="home-project__title">{project.title}</span>
                  <span className="home-project__subtitle">{project.subtitle}</span>
                  <span id={`project-description-${project.slug}`} className="home-project__peek">{project.description}</span>
                  <span className="home-project__open">Open live project <ArrowUpRight size={14} aria-hidden="true" /></span>
                </a>
                <button
                  type="button"
                  className="home-project__details"
                  aria-expanded={expanded}
                  aria-controls={detailId}
                  onClick={() => setExpandedSlug(expanded ? null : project.slug)}
                >
                  {expanded ? 'Hide project details' : 'View project details'}
                  <ChevronDown className={expanded ? 'is-open' : ''} size={15} aria-hidden="true" />
                </button>
                <div id={detailId} className="home-project__details-panel" hidden={!expanded}>
                  {expanded && <ProjectDetail project={project} />}
                </div>
              </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
