import { ArrowUpRight } from 'lucide-react';
import { archiveProjects as archive, featuredPreviewProjects as featured } from '../../data/projects.js';
import { projectUrl } from '../../utils/urls.js';
import { Building } from '../city/City.jsx';
import TurningBuilding from '../city/TurningBuilding.jsx';
import BrowserPreview from '../projects/BrowserPreview.jsx';
import InlineRecording from '../projects/InlineRecording.jsx';
import ProjectCover from '../projects/ProjectCover.jsx';
import { PixelHeadingText } from './PixelTitle.jsx';

function ProjectLinks({ project }) {
  return (
    <ul className="plot__links">
      <li><a className="btn btn--primary" href={projectUrl(project.slug)} aria-label={`Read the ${project.title} case study`}>Case study</a></li>
      {project.links?.demo && (
        <li><a className="btn" href={project.links.demo} target="_blank" rel="noopener noreferrer"
          aria-label={`Open ${project.title} ${project.status?.toLowerCase() ?? 'demo'} in a new tab`}>{project.status ?? 'Demo'} <ArrowUpRight size={16} aria-hidden="true" /></a></li>
      )}
      {project.links?.repo && (
        <li><a className="btn" href={project.links.repo} target="_blank" rel="noopener noreferrer"
          aria-label={`Open ${project.title} source code in a new tab`}>Source <ArrowUpRight size={16} aria-hidden="true" /></a></li>
      )}
    </ul>
  );
}

// Plots stack as you scroll, so tabbing back to a covered one must uncover it.
function uncover({ currentTarget, target }) {
  if (!target.matches(':focus-visible') || getComputedStyle(currentTarget).position !== 'sticky') return;
  let top = currentTarget.parentElement.getBoundingClientRect().top + window.scrollY;
  for (let slot = currentTarget.previousElementSibling; slot; slot = slot.previousElementSibling) top += slot.offsetHeight;
  const header = document.querySelector('.site-header')?.offsetHeight ?? 0;
  window.scrollTo({ top: top - header, behavior: 'instant' });
}

export default function Work() {
  return (
    <section id="projects" className="work" aria-labelledby="projects-title" tabIndex={-1}>
      <div className="container work__head">
        <h2 id="projects-title"><PixelHeadingText text="Work" className="section-title-text" /></h2>
        <p>Every building on the street is a project. Start with these.</p>
      </div>

      <ol className="plots">
        {featured.map((project, index) => (
          <li className="plot-slot" key={project.slug} onFocus={uncover}>
            <article className="plot" data-project={project.slug} style={{ '--hue': project.hue }} data-card>
              <div className="plot__copy" data-reveal="left">
                <h3><PixelHeadingText text={project.title} /></h3>
                <p className="plot__subtitle">{project.subtitle}</p>
                <p className="plot__description">{project.description}</p>
                <ul className="plot__tech" aria-label={`${project.title} is built with`}>
                  {project.technologies.map((name, i) => <li key={name} style={{ '--i': i }}>{name}</li>)}
                </ul>
                <ProjectLinks project={project} />
              </div>
              <div className="plot__visual" data-reveal="right">
                <BrowserPreview project={project}>
                  <ProjectCover project={project} sizes="(max-width: 60rem) 90vw, 48vw" />
                  {project.preview?.kind === 'recording' && <InlineRecording recording={project.preview} />}
                </BrowserPreview>
              </div>
              <div className="plot__building" aria-hidden="true"><TurningBuilding project={project} /></div>
            </article>
          </li>
        ))}
      </ol>

      {archive.length > 0 && (
        <div className="container more-work">
          <h3 id="more-projects" tabIndex={-1}>More projects</h3>
          <ul>
            {archive.map((project, index) => (
              <li key={project.slug} data-reveal={index % 2 ? 'right' : 'left'}>
                <article className="lot" data-project={project.slug} style={{ '--hue': project.hue }} data-card>
                  <div className="lot__ground" aria-hidden="true"><Building slug={project.slug} /></div>
                  <div className="lot__copy">
                    <h4><a href={projectUrl(project.slug)}>{project.title}</a></h4>
                    <p className="lot__subtitle">{project.subtitle}</p>
                    <p>{project.description}</p>
                    <p className="lot__links">
                      {project.links?.demo && <a href={project.links.demo} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.title} ${project.status?.toLowerCase() ?? 'preview'} in a new tab`}>{project.status === 'Experimental' ? 'Preview' : project.status ?? 'Preview'} <ArrowUpRight size={15} aria-hidden="true" /></a>}
                      {project.links?.repo && <a href={project.links.repo} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.title} source code in a new tab`}>Source <ArrowUpRight size={15} aria-hidden="true" /></a>}
                    </p>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
