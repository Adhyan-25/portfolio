import { ArrowLeft, ArrowUpRight, Star } from 'lucide-react';
import ThemeSwitcher from '../layout/ThemeSwitcher.jsx';
import ScrollReveal from './ScrollReveal.jsx';
import ProjectDetail from './ProjectDetail.jsx';
import ProjectReadme from './ProjectReadme.jsx';

export default function ProjectPage({ project, onHome, theme, onThemeChange }) {
  if (!project) {
    return (
      <div className="project-page project-page--missing">
        <a className="btn" href="/" onClick={(event) => { event.preventDefault(); onHome(); }}>
          <ArrowLeft size={16} aria-hidden="true" />
          Back to portfolio
        </a>
        <h1>Project not found</h1>
        <p className="dim">That project page is no longer available.</p>
      </div>
    );
  }

  return (
    <div className="project-page">
      <header className="site-header project-page__header">
        <div className="container project-page__header-inner">
          <a className="brand" href="/" onClick={(event) => { event.preventDefault(); onHome(); }}>
            <span className="brand__name">adhyan@portfolio</span>
            <span className="brand__version">PROJECT FILE</span>
          </a>
          <div className="project-page__header-actions">
            <a className="btn btn--small btn--ghost project-page__back" href="/" onClick={(event) => { event.preventDefault(); onHome(); }}>
              <ArrowLeft size={15} aria-hidden="true" />
              <span>All projects</span>
            </a>
            <ThemeSwitcher theme={theme} onChange={onThemeChange} />
          </div>
        </div>
      </header>

      <div className="project-page__main">
        <div className="container">
          <ScrollReveal as="section" className="project-page__intro">
            <p className="section__prompt"><span className="section__sigil">$</span> project details / {project.slug}</p>
            <div className="project-page__title-row">
              <div>
                <p className="project-page__eyebrow">{project.categories?.join(' / ')}</p>
                <h1>{project.title}</h1>
                {project.subtitle && <p className="project-page__subtitle">{project.subtitle}</p>}
              </div>
              {project.status && <span className="badge">{project.status}</span>}
            </div>
            <p className="project-page__description">{project.description}</p>
            {project.highlight && <p className="project__highlight">{project.highlight}</p>}
            <ul className="project__links">
              {Object.entries(project.links || {}).map(([key, url]) => (
                <li key={key}>
                  <a className="btn btn--small" href={url} target="_blank" rel="noopener noreferrer">
                    <ArrowUpRight size={15} aria-hidden="true" />
                    <span>{key === 'repo' ? 'Source code' : key === 'demo' ? 'Open live site' : key}</span>
                  </a>
                </li>
              ))}
            {project.links?.repo && (
              <li>
                <a className="btn btn--small" href={`${project.links.repo}/stargazers`} target="_blank" rel="noopener noreferrer">
                  <Star size={15} aria-hidden="true" />
                  <span>Star repo</span>
                </a>
              </li>
            )}
            </ul>
          </ScrollReveal>

          {project.links?.demo && (
            <ScrollReveal as="section" className="project-page__preview" aria-labelledby="project-preview-title">
              <div className="project-page__section-heading">
                <div>
                  <p className="section__prompt"><span className="section__sigil">$</span> live preview</p>
                  <h2 id="project-preview-title">{project.title} in the browser</h2>
                </div>
                <a className="btn btn--small" href={project.links.demo} target="_blank" rel="noopener noreferrer">
                  <ArrowUpRight size={15} aria-hidden="true" />
                  <span>Open separately</span>
                </a>
              </div>
              <div className="project-page__frame-wrap">
                <iframe
                  className="project-page__frame"
                  src={project.links.demo}
                  title={`${project.title} live preview`}
                  loading="lazy"
                  allow="clipboard-read; clipboard-write"
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
            </ScrollReveal>
          )}

          <ScrollReveal as="section" className="project-page__overview" aria-labelledby="project-overview-title">
            <h2 id="project-overview-title">Project overview</h2>
            <ProjectDetail project={{ ...project, links: {} }} />
          </ScrollReveal>

          <ScrollReveal as="div" className="project-page__readme-reveal">
            <ProjectReadme project={project} />
          </ScrollReveal>
        </div>
      </div>
    </div>
  );
}
