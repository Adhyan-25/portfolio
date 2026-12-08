import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { projects } from '../../data/projects.js';
import ScrollReveal from './ScrollReveal.jsx';

function ProjectPreview({ project }) {
  const screenRef = useRef(null);
  const [frameReady, setFrameReady] = useState(false);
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

  return (
    <div ref={screenRef} className="home-project__screen">
      <iframe
        className={frameReady ? 'is-loaded' : ''}
        src={project.links.demo}
        title={`${project.title} website preview`}
        loading="lazy"
        tabIndex={-1}
        sandbox="allow-scripts allow-same-origin allow-forms"
        onLoad={() => setFrameReady(true)}
      />
      <div className={`home-project__loading${frameReady ? ' is-ready' : ''}`} aria-hidden="true">
        <span className="home-project__load-line" />
        <span>Loading live preview…</span>
      </div>
    </div>
  );
}

export default function FeaturedProjects({ onOpenProject }) {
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
                    <ProjectPreview project={project} />
                  </div>
                  <span className="home-project__title">{project.title}</span>
                  <span className="home-project__subtitle">{project.subtitle}</span>
                  <span id={`project-description-${project.slug}`} className="home-project__peek">{project.description}</span>
                  <span className="home-project__open">Open live project <ArrowUpRight size={14} aria-hidden="true" /></span>
                </a>
                <button
                  type="button"
                  className="home-project__details"
                  onClick={() => onOpenProject(project.slug)}
                >
                  View project details
                  <ArrowUpRight size={15} aria-hidden="true" />
                </button>
              </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
