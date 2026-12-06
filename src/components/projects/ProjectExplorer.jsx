import { useEffect, useMemo, useState } from 'react';
import { config } from '../../config.js';
import { projects } from '../../data/projects.js';
import Section from '../sections/Section.jsx';
import ProjectDetail from './ProjectDetail.jsx';
import ScrollReveal from './ScrollReveal.jsx';

export default function ProjectExplorer({ selectedSlug, onSelect }) {
  const [category, setCategory] = useState('All');

  const projectList = useMemo(
    () => [...projects].sort((a, b) => Number(b.featured) - Number(a.featured)),
    [],
  );
  const categories = useMemo(
    () => ['All', ...new Set(projectList.flatMap((p) => p.categories || []))],
    [projectList],
  );
  const visible = projectList.filter((p) => category === 'All' || (p.categories || []).includes(category));
  const current = projects.find((p) => p.slug === selectedSlug);

  // When the terminal opens a project, make sure a filter isn't hiding it.
  useEffect(() => {
    if (selectedSlug) setCategory('All');
  }, [selectedSlug]);

  if (!projects.length) {
    return (
      <Section id="projects" title="Projects" tone="alt">
        <p className="dim">Projects will appear here once they are added to src/data/projects.js.</p>
      </Section>
    );
  }

  return (
    <Section id="projects" title="Project details" tone="alt">
      {projectList.length >= config.projects.filterMinCount && (
        <div className="filters" role="group" aria-label="Filter projects by category">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              className="chip"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      <ScrollReveal className="explorer">
        <div className="explorer__intro">
          <h3>All projects</h3>
          <p className="dim">Featured work comes first, followed by smaller builds. Choose any project to see its details.</p>
        </div>
        <ul className="explorer__list" aria-label="Projects">
          {visible.map((p) => (
            <li key={p.slug}>
              <button
                type="button"
                className="explorer__item"
                aria-current={current?.slug === p.slug ? 'true' : undefined}
                aria-expanded={current?.slug === p.slug}
                onClick={() => onSelect(current?.slug === p.slug ? null : p.slug)}
              >
                {p.featured && <span className="badge badge--small">Featured</span>}
                <strong>{p.title}</strong>
                <span className="dim">{p.subtitle}</span>
                <span className="explorer__action">{current?.slug === p.slug ? 'Hide details −' : 'View details +'}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="explorer__detail" aria-live="polite">
          {current ? (
            <>
              <button className="explorer__back" type="button" onClick={() => onSelect(null)}>← Back to project list</button>
              <ProjectDetail key={current.slug} project={current} />
            </>
          ) : (
            <p className="dim explorer__hint">Select a project to see its features, stack and links.</p>
          )}
        </div>
      </ScrollReveal>
    </Section>
  );
}
