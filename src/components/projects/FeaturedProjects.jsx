import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { archiveProjects as archive, featuredPreviewProjects as featured } from '../../data/projects.js';
import { projectUrl } from '../../utils/urls.js';
import ProjectCover from './ProjectCover.jsx';
import BrowserPreview from './BrowserPreview.jsx';
import { PixelHeadingText } from '../sections/PixelTitle.jsx';
import DesktopNotebook from './highlights/DesktopNotebook.jsx';
import MobileNotebook from './highlights/MobileNotebook.jsx';
import { ProjectArchive } from './highlights/ProjectArchive.jsx';
import StoryPreview from './highlights/StoryPreview.jsx';

const mobileNotebookQuery = '(max-width: 53rem) and (prefers-reduced-motion: no-preference), (max-width: 62rem) and (orientation: landscape) and (pointer: coarse) and (prefers-reduced-motion: no-preference)';

export default function FeaturedProjects() {
  const chapters = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [wideStory, setWideStory] = useState(false);
  const [mobileNotebook, setMobileNotebook] = useState(() => window.matchMedia(mobileNotebookQuery).matches);

  useEffect(() => {
    const media = window.matchMedia(mobileNotebookQuery);
    const update = () => setMobileNotebook(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);


  useEffect(() => {
    if (mobileNotebook) {
      setWideStory(false);
      setActiveIndex(0);
      return undefined;
    }
    const layout = window.matchMedia('(min-width: 61rem) and (min-height: 40rem) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let observer;

    function syncLayout() {
      observer?.disconnect();
      if (!('IntersectionObserver' in window)) return;
      setWideStory(layout.matches);
      const readingLine = Math.round(window.innerHeight * 0.44);
      const below = Math.max(0, window.innerHeight - readingLine - 2);
      observer = new IntersectionObserver((entries) => {
        const entered = entries.find((entry) => entry.isIntersecting);
        if (entered) setActiveIndex(Number(entered.target.dataset.chapter));
      }, { rootMargin: `-${readingLine}px 0px -${below}px 0px` });
      chapters.current?.querySelectorAll('[data-chapter]').forEach((chapter) => observer.observe(chapter));
    }

    layout.addEventListener('change', syncLayout);
    window.addEventListener('resize', syncLayout, { passive: true });
    syncLayout();
    return () => {
      layout.removeEventListener('change', syncLayout);
      window.removeEventListener('resize', syncLayout);
      observer?.disconnect();
    };
  }, [mobileNotebook]);

  return (
    <section id="projects" className="home-projects" aria-labelledby="projects-title">
      <div className="container wrap">
        <div className="home-projects__heading">
          <h2 id="projects-title"><PixelHeadingText text="Highlights" className="section-title-text" /></h2>
        </div>

        {featured.length > 0 && (mobileNotebook ? <MobileNotebook /> : (
          <div className="work-story" data-sticky={wideStory}>
            <div className="work-story__left">
              {wideStory && <DesktopNotebook activeIndex={activeIndex} chapters={chapters} />}
              <div className="home-projects__grid" ref={chapters}>
                {wideStory && <div className="work-story__intro-runway" aria-hidden="true" />}
                {featured.map((project, index) => (
                  <article className="work-card" key={project.slug} data-project={project.slug}
                    data-chapter={index} data-current={index === activeIndex}>
                    {!wideStory && (
                      <div className="work-card__visual">
                        <BrowserPreview project={project} className="work-preview-window">
                          <ProjectCover project={project} sizes="(max-width: 46rem) 76vw, 51vw" />
                        </BrowserPreview>
                      </div>
                    )}
                    <div className={wideStory ? "work-card__body work-card__body--fallback" : "work-card__body"}>
                      <h3><a className="work-card__case" href={projectUrl(project.slug)} aria-label={`Read more about ${project.title}`}><span>{project.title}</span></a></h3>
                      <ul className="work-card__links">
                        <li aria-hidden="true"><span className="work-card__label">Read more <ArrowUpRight size={16} aria-hidden="true" /></span></li>
                        {project.links?.demo && (
                          <li><a href={project.links.demo} target="_blank" rel="noopener noreferrer"
                            aria-label={`Open ${project.title} live demo in a new tab`}>Live demo <ArrowUpRight size={16} aria-hidden="true" /></a></li>
                        )}
                      </ul>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {wideStory && featured.length > 0 && <StoryPreview activeIndex={activeIndex} />}
          </div>
        ))}

        {archive.length > 0 && <ProjectArchive />}
      </div>
    </section>
  );
}
