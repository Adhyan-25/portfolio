import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { projects } from '../../data/projects.js';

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

const chapterCopy = {
  halo: ['AI / local-first routing', 'Route models with a fallback you control.'],
  magicmarket: ['Developer tools / API discovery', 'Find an API from inside your coding tools.'],
  guidehub: ['AI / source-grounded search', 'Get answers you can trace back to the source.'],
  apiguard: ['DevSecOps / API authorization', 'Surface authorization issues before release.'],
};

function Chapter({ project, number, onOpenProject }) {
  const [category, takeaway] = chapterCopy[project.slug] || [project.subtitle, project.description];
  return (
    <li className="work-chapter" data-project={project.slug} id={'chapter-' + project.slug}>
      <article className="work-chapter__card" aria-labelledby={'chapter-title-' + project.slug}>
        <div className="work-chapter__copy">
          <p className="work-chapter__number"><span aria-hidden="true">{number} / </span>{category}</p>
          <h3 id={'chapter-title-' + project.slug} className="work-chapter__title"><span>{project.title}</span></h3>
          <p className="work-chapter__takeaway">{takeaway}</p>
          <p className="work-chapter__description">{project.description}</p>
          <div className="work-chapter__actions">
            <a href={project.links.demo} target="_blank" rel="noopener noreferrer">Open live site <ArrowUpRight size={16} aria-hidden="true" /></a>
            <button type="button" className="home-project__details" onClick={() => onOpenProject(project.slug)}>
              {project.slug === 'halo' ? 'View HALO details' : 'Project details'}
            </button>
          </div>
        </div>
        <a className="work-chapter__screen home-project__window" href={project.links.demo}
          target="_blank" rel="noopener noreferrer" aria-label={'Open ' + project.title + ' in a new tab'}>
          <div className="home-project__bar" aria-hidden="true">
            <span className="home-project__lights"><i /><i /><i /></span>
            <span className="home-project__address">{new URL(project.links.demo).hostname}</span>
            <ArrowUpRight size={14} />
          </div>
          <ProjectPreview project={project} />
        </a>
      </article>
    </li>
  );
}

export default function FeaturedProjects({ onOpenProject }) {
  const featured = Object.keys(chapterCopy)
    .map(slug => projects.find(project => project.slug === slug && project.featured && project.links?.demo))
    .filter(Boolean);
  if (!featured.length) return null;

  return (
    <section id="selected-work" className="home-projects work-chapters" aria-labelledby="home-projects-title">
      <div className="container">
        <header className="work-chapters__heading">
          <div>
            <p className="editorial-kicker">Project chapters / 01–04</p>
            <h2 id="home-projects-title">Selected work<span aria-hidden="true">.</span></h2>
          </div>
          <a className="home-projects__all" href="#projects">Explore all projects <ArrowUpRight size={15} aria-hidden="true" /></a>
        </header>
        <ol className="work-chapters__list">
          {featured.map((project, index) => (
            <Chapter key={project.slug} project={project} number={String(index + 1).padStart(2, '0')} onOpenProject={onOpenProject} />
          ))}
        </ol>
      </div>
    </section>
  );
}
