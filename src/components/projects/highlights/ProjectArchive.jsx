import { memo, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { archiveProjects as archive } from '../../../data/projects.js';
import { projectUrl } from '../../../utils/urls.js';
import ProjectCover from '../ProjectCover.jsx';
import BrowserPreview from '../BrowserPreview.jsx';

const archiveDesktopQuery = '(min-width: 53rem) and (hover: hover) and (pointer: fine)';

export const ProjectArchive = memo(function ProjectArchive() {
  const [staticArchive, setStaticArchive] = useState(() => window.matchMedia(archiveDesktopQuery).matches);
  const archiveSection = useRef(null);

  useEffect(() => {
    const layout = window.matchMedia(archiveDesktopQuery);
    const syncLayout = () => setStaticArchive(layout.matches);
    layout.addEventListener('change', syncLayout);
    syncLayout();
    return () => layout.removeEventListener('change', syncLayout);
  }, []);

  useEffect(() => {
    const section = archiveSection.current;
    if (!staticArchive || !section || !('IntersectionObserver' in window)) return undefined;
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const items = section.querySelectorAll('.project-archive__grid > li');
    let observer;

    function syncMotion() {
      observer?.disconnect();
      delete section.dataset.pairedArrival;
      items.forEach((item) => { delete item.dataset.archiveArrived; });
      if (!motion.matches) return;
      section.dataset.pairedArrival = '';
      // Observe the untransformed grid slots and let each pair settle once its
      // preview is substantially on screen, independent of wheel speed.
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.intersectionRatio >= 0.3) entry.target.dataset.archiveArrived = '';
          else if (!entry.isIntersecting && entry.boundingClientRect.top >= (entry.rootBounds?.bottom ?? window.innerHeight)) delete entry.target.dataset.archiveArrived;
        }
      }, { threshold: [0, 0.3], rootMargin: '0px 0px -1px' });
      items.forEach((item) => observer.observe(item));
    }

    syncMotion();
    motion.addEventListener('change', syncMotion);
    return () => {
      motion.removeEventListener('change', syncMotion);
      observer?.disconnect();
      delete section.dataset.pairedArrival;
      items.forEach((item) => { delete item.dataset.archiveArrived; });
    };
  }, [staticArchive]);

  const cards = (
    <ul className="project-archive__grid">
      {archive.map((project) => (
        <li key={project.slug}>
          <article className="project-archive__card" data-project={project.slug}>
            <a className="project-archive__cover" href={projectUrl(project.slug)}>
              <div className="project-archive__visual">
                <BrowserPreview project={project}>
                  <ProjectCover project={project} sizes="(max-width: 46rem) 88vw, (max-width: 70rem) 43vw, 27vw" />
                </BrowserPreview>
              </div>
              <div className="project-archive__body">
                <strong>{project.title}</strong>
              </div>
            </a>
            <div className="project-archive__links">
              {project.links?.demo && <a href={project.links.demo} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.title} preview in a new tab`}>Preview <ArrowUpRight size={15} aria-hidden="true" /></a>}
              {project.links?.repo && <a href={project.links.repo} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.title} source code in a new tab`}>Source <ArrowUpRight size={15} aria-hidden="true" /></a>}
            </div>
          </article>
        </li>
      ))}
    </ul>
  );

  return staticArchive ? (
    <section ref={archiveSection} className="project-archive" aria-labelledby="more-projects">
      <h3 id="more-projects" className="project-archive__heading" tabIndex={-1}>More projects</h3>
      {cards}
    </section>
  ) : (
    <details className="project-archive">
      <summary id="more-projects" className="project-archive__heading">
        <span>More projects</span>
        <span className="project-archive__toggle" aria-hidden="true"><ChevronDown size={20} /></span>
      </summary>
      {cards}
    </details>
  );
});
