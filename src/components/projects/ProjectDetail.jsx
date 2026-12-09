import { ExternalLink } from 'lucide-react';
import ArchitectureDiagram from './ArchitectureDiagram.jsx';
import AutocompleteDemo from './AutocompleteDemo.jsx';

const STATUS_LABEL = { implemented: 'Implemented', planned: 'Planned' };

function Feature({ feature }) {
  const badge = STATUS_LABEL[feature.status] && (
    <span className="badge badge--small">{STATUS_LABEL[feature.status]}</span>
  );

  // Short features (name + one line) are shown flat; detailed ones expand.
  if (!feature.how && !feature.why) {
    return (
      <div className="feature feature--simple">
        <strong>
          {feature.name}
          {badge}
        </strong>
        <p className="dim">{feature.plain}</p>
      </div>
    );
  }

  return (
    <details className="feature">
      <summary>
        <span>{feature.name}</span>
        {badge}
      </summary>
      <dl className="feature__body">
        {feature.plain && (
          <div>
            <dt>In plain English</dt>
            <dd>{feature.plain}</dd>
          </div>
        )}
        {feature.how && (
          <div>
            <dt>How it works</dt>
            <dd>{feature.how}</dd>
          </div>
        )}
        {feature.why && (
          <div>
            <dt>Why this, and the trade-offs</dt>
            <dd>{feature.why}</dd>
          </div>
        )}
      </dl>
    </details>
  );
}

export default function ProjectDetail({ project, standalone = false }) {
  const links = Object.entries(project.links || {}).filter(([, url]) => Boolean(url));
  const Heading = standalone ? 'h3' : 'h4';
  return (
    <article className="project" aria-labelledby={standalone ? 'project-overview-title' : `project-${project.slug}`}>
      {!standalone && (
        <header className="project__head">
          <h3 id={`project-${project.slug}`} className="project__title">
            {project.title}
            {project.subtitle && <span className="project__subtitle"> {project.subtitle}</span>}
          </h3>
          {project.status && <span className="badge">{project.status}</span>}
        </header>
      )}

      {!standalone && <p className="prose">{project.description}</p>}
      {!standalone && project.highlight && <p className="project__highlight">{project.highlight}</p>}
      {project.disclaimer && <p className="project__disclaimer">{project.disclaimer}</p>}

      <Heading className="subhead">Technologies</Heading>
      <ul className="tags">
        {project.technologies.map((t) => (
          <li key={t} className="tag">
            {t}
          </li>
        ))}
      </ul>

      {!standalone && links.length > 0 && (
        <ul className="project__links">
          {links.map(([key, url]) => (
            <li key={key}>
              <a className="btn btn--small" href={url} target="_blank" rel="noopener noreferrer">
                <ExternalLink size={16} aria-hidden="true" />
                <span>{key === 'repo' ? 'Source code' : key === 'demo' ? 'Live demo' : key}</span>
              </a>
            </li>
          ))}
        </ul>
      )}

      {project.features?.length > 0 && (
        <>
          <Heading className="subhead">Features</Heading>
          <div className="features">
            {project.features.map((f) => (
              <Feature key={f.name} feature={f} />
            ))}
          </div>
        </>
      )}

      {project.steps?.length > 0 && (
        <>
          <Heading className="subhead">How it works</Heading>
          <ol className="steps">
            {project.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </>
      )}

      {project.notes && <p className="project__notes">{project.notes}</p>}

      {project.architecture && <ArchitectureDiagram architecture={project.architecture} />}
      {project.demo === 'autocomplete' && <AutocompleteDemo />}
    </article>
  );
}
