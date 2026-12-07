import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { projects } from '../../data/projects.js';
import Section from '../sections/Section.jsx';
import ProjectDetail from './ProjectDetail.jsx';
import ScrollReveal from './ScrollReveal.jsx';

function ProjectCards({ items, current, onSelect }) {
  return (
    <ul className="explorer__list" aria-label={items.some((project) => project.featured) ? 'Featured projects' : 'Other projects'}>
      {items.map((project) => {
        const selected = current?.slug === project.slug;
        return (
        <li key={project.slug} className={selected ? 'is-expanded' : undefined}>
          <button
            type="button"
            className="explorer__item"
            aria-current={selected ? 'true' : undefined}
            aria-expanded={selected}
            onClick={() => onSelect(project)}
          >
            {project.featured && <span className="badge badge--small">Featured</span>}
            <strong>{project.title}</strong>
            <span className="dim">{project.subtitle}</span>
            <span className="explorer__summary">{project.description}</span>
            <span className="explorer__action">{selected ? 'Hide details −' : 'View details +'}</span>
          </button>
          {selected && (
            <div className="explorer__inline-detail">
              <ProjectDetail project={project} />
            </div>
          )}
        </li>
        );
      })}
    </ul>
  );
}

export default function ProjectExplorer({ selectedSlug, onSelect }) {
  const [showOtherProjects, setShowOtherProjects] = useState(false);
  const featuredProjects = projects.filter((project) => project.featured);
  const otherProjects = projects.filter((project) => !project.featured);
  const current = projects.find((project) => project.slug === selectedSlug);

  useEffect(() => {
    if (current && !current.featured) setShowOtherProjects(true);
  }, [current]);

  if (!projects.length) {
    return (
      <Section id="projects" title="Projects" tone="alt">
        <p className="dim">Projects will appear here once they are added to src/data/projects.js.</p>
      </Section>
    );
  }

  const selectProject = (project) => {
    if (!project.featured) setShowOtherProjects(true);
    onSelect(current?.slug === project.slug ? null : project.slug);
  };

  const toggleOtherProjects = () => {
    const next = !showOtherProjects;
    setShowOtherProjects(next);
    if (!next && current && !current.featured) onSelect(null);
  };

  return (
    <Section id="projects" title="Projects" tone="alt">
      <ScrollReveal className="explorer">
        <div className="explorer__intro">
          <h3>Featured projects</h3>
          <p className="dim">A quick look at the work I’m highlighting. Select a project for its details.</p>
        </div>

        <ProjectCards items={featuredProjects} current={current} onSelect={selectProject} />

        {otherProjects.length > 0 && (
          <>
            <button
              type="button"
              className="explorer__other-toggle"
              aria-expanded={showOtherProjects}
              aria-controls="other-project-list"
              onClick={toggleOtherProjects}
            >
              <span>Other Projects</span>
              <span className="explorer__other-count">
                {otherProjects.length} {otherProjects.length === 1 ? 'project' : 'projects'}
                <ChevronDown className={showOtherProjects ? 'is-open' : ''} size={18} aria-hidden="true" />
              </span>
            </button>
            <div id="other-project-list" className="explorer__other-list" hidden={!showOtherProjects}>
              {showOtherProjects && (
                <ProjectCards items={otherProjects} current={current} onSelect={selectProject} />
              )}
            </div>
          </>
        )}

      </ScrollReveal>
    </Section>
  );
}
