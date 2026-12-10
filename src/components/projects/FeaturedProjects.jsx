import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { projects } from '../../data/projects.js';
import ScrollReveal from './ScrollReveal.jsx';

const previewProjects = new Set(['halo', 'apiguard', 'magicmarket', 'guidehub']);

function ProjectPreview({ project }) {
  const [imageFailed, setImageFailed] = useState(false);
  const screenshot = previewProjects.has(project.slug) ? `/project-previews/${project.slug}.webp` : null;
  return (
    <div className="home-project__screen">
      {screenshot && !imageFailed ? (
        <img
          className="home-project__screenshot"
          src={screenshot}
          width={960}
          height={600}
          loading="lazy"
          decoding="async"
          draggable={false}
          alt=""
          onError={() => setImageFailed(true)}
        />
      ) : (
        <div className="home-project__preview-fallback">
          <span>Landing preview unavailable</span>
          <strong>{project.title}</strong>
          <span>Open the project to see it live.</span>
        </div>
      )}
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
        <nav className="home-projects__index" aria-label="Jump to a live project">
          {featured.map((project) => (
            <a href={`#live-${project.slug}`} key={project.slug}>{project.slug === 'halo' ? 'HALO' : project.title}</a>
          ))}
        </nav>
        <div className="home-projects__grid">
          {featured.map((project) => {
            return (
              <ScrollReveal className="home-project-reveal" id={`live-${project.slug}`} key={project.slug} tabIndex={-1}>
              <div className="home-project">
                <a
                  className="home-project__demo-link"
                  href={project.links.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${project.title} website in a new tab`}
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
