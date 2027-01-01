import { useState } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import ProjectCover from './ProjectCover.jsx';
import BrowserPreview from './BrowserPreview.jsx';
import ProjectDetail from './ProjectDetail.jsx';
import ProjectReadme from './ProjectReadme.jsx';
import ProjectPreview from './ProjectPreview.jsx';
import { PixelHeadingText } from '../sections/PixelTitle.jsx';
import { Building } from '../city/City.jsx';
import TurningBuilding from '../city/TurningBuilding.jsx';
import { projects } from '../../data/projects.js';
import { projectUrl } from '../../utils/urls.js';
import '../../styles/projects.css';
import '../../styles/architecture-diagram.css';
import '../../styles/autocomplete-demo.css';
import '../../styles/project-page.css';

export default function ProjectPage({ project }) {

  if (!project) {
    return (
      <div className="container project-page--missing">
        <h1>Project not found</h1>
        <p className="dim">That project page is no longer available.</p>
        <a className="btn btn--primary" href="/#projects"><ArrowLeft size={16} aria-hidden="true" /> Back to projects</a>
      </div>
    );
  }

  const place = projects.indexOf(project);
  const neighbours = [projects.at(place - 1), projects[(place + 1) % projects.length]];

  return (
    <article className="project-page" style={{ '--hue': project.hue }}>
      <header className="project-page__intro">
        <div className={`container project-page__lead${project.coverAlt ? ' project-page__lead--visual' : ''}`}>
          <div>
            <h1><PixelHeadingText text={project.title} /></h1>
            {project.subtitle && <p className="project-page__subtitle">{project.subtitle}</p>}
            <p className="project-page__description">{project.description}</p>
            <ul className="project__links">
              {Object.entries(project.links ?? {}).map(([key, url]) => (
                <li key={key}>
                  <a className={`btn${key === 'demo' ? ' btn--primary' : ' btn--ghost'}`} href={url} target="_blank" rel="noopener noreferrer">
                    <span>{key === 'repo' ? 'Source code' : key === 'demo' ? 'Open live site' : key}</span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                </li>
              ))}
              {project.demo === "autocomplete" && (
                <li><a className="btn btn--ghost" href="#local-autocomplete">Try local autocomplete</a></li>
              )}
            </ul>
          </div>
          {project.coverAlt && <figure className="project-page__cover"><BrowserPreview project={project}><ProjectCover project={project} loading="eager" sizes="(max-width: 53rem) 90vw, 41vw" /></BrowserPreview></figure>}
        </div>
        <div className="project-page__building" aria-hidden="true"><TurningBuilding project={project} /></div>
      </header>

      <div className="container project-page__main">
        <ProjectPreview key={project.slug} project={project} />

        <section className="project-page__overview" aria-labelledby="project-overview-title">
          <h2 id="project-overview-title">Project overview</h2>
          <ProjectDetail project={project} />
        </section>

        {project.terminalGuide && (
          <section className="project-readme project-page__cli" aria-labelledby="project-cli-title">
            <div className="project-readme__heading">
              <h2 id="project-cli-title">{project.terminalGuide.title}</h2>
              <a className="btn btn--ghost" href={project.terminalGuide.docs}>
                CLI guide <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
            <div className="project-readme__body">
              <p>{project.terminalGuide.summary}</p>
              <pre><code>{project.terminalGuide.commands.join('\n')}</code></pre>
              <p>{project.terminalGuide.requirements}</p>
              <ul>
                {project.terminalGuide.features.map((feature) => <li key={feature}>{feature}</li>)}
              </ul>
            </div>
          </section>
        )}

        {project.links?.repo && <ProjectReadme project={project} />}

        <nav className="project-page__next" aria-label="Neighbouring projects">
          {neighbours.map((next, index) => (
            <a key={next.slug} className="next-door" href={projectUrl(next.slug)} style={{ '--hue': next.hue }} data-project={next.slug}>
              <Building slug={next.slug} />
              <span>{index ? 'Next project' : 'Previous project'}<strong>{next.title}</strong></span>
            </a>
          ))}
        </nav>
      </div>
    </article>
  );
}
