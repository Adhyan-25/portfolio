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

export default function ProjectDetail({ project }) {
  return (
    <div className="project">
      {project.highlight && <p className="project__highlight">{project.highlight}</p>}
      {project.disclaimer && <p className="project__disclaimer">{project.disclaimer}</p>}

      <h3 className="subhead">Technologies</h3>
      <ul className="tags">
        {project.technologies.map((t) => (
          <li key={t} className="tag">
            {t}
          </li>
        ))}
      </ul>

      {project.features?.length > 0 && (
        <>
          <h3 className="subhead">Features</h3>
          <div className="features">
            {project.features.map((f) => (
              <Feature key={f.name} feature={f} />
            ))}
          </div>
        </>
      )}

      {project.steps?.length > 0 && (
        <>
          <h3 className="subhead">How it works</h3>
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
    </div>
  );
}
