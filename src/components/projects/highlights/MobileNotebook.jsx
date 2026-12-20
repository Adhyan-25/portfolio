import { ArrowUpRight } from 'lucide-react';
import { featuredPreviewProjects as featured } from '../../../data/projects.js';
import { projectUrl } from '../../../utils/urls.js';
import ProjectCover from '../ProjectCover.jsx';
import BrowserPreview from '../BrowserPreview.jsx';
import { PixelHeadingText } from '../../sections/PixelTitle.jsx';
import { NotebookEmbroidery } from './NotebookArtwork.jsx';
import { useMobileNotebook } from './useMobileNotebook.js';

export default function MobileNotebook() {
  const { scene, runway, stage, track } = useMobileNotebook();
  const project = featured[scene.page - 1];

  function face(index) {
    if (index === scene.front) return scene.back < 0 ? 'rest' : 'turning';
    return index === scene.back ? 'underneath' : 'hidden';
  }

  return (
    <div className="mobile-notebook__runway" ref={runway}>
      <div className="mobile-notebook" ref={stage} role="group" aria-label="Highlighted projects notebook">
        <div id="mobile-notebook-page" className="mobile-notebook__page" data-page={project ? 'project' : 'cover'}
          data-project={project?.slug}>
          <div className="mobile-notebook__face mobile-notebook__cover" data-face={face(0)} inert={scene.page !== 0 ? '' : undefined}>
            <NotebookEmbroidery mobile />
            <h3 className="mobile-notebook__title">
              <PixelHeadingText text="Highlighted Projects" />
            </h3>
          </div>
          {featured.map((item, index) => {
            const number = index + 1;
            const active = number === scene.page;
            return (
              <div key={item.slug} className="mobile-notebook__face mobile-notebook__leaf"
                data-face={face(number)} data-project={item.slug} inert={!active ? '' : undefined}>
                <h3 className="mobile-notebook__title">
                  <PixelHeadingText text={item.title} />
                </h3>
                <div className="mobile-notebook__preview">
                  <BrowserPreview project={item}>
                    <ProjectCover project={item} sizes="(max-width: 53rem) 86vw, 33rem" />
                  </BrowserPreview>
                </div>
                <ul className="mobile-notebook__actions">
                  <li><a href={projectUrl(item.slug)} aria-label={`Read more about ${item.title}`}>
                    Read more <ArrowUpRight size={16} aria-hidden="true" />
                  </a></li>
                  {item.links?.demo && (
                    <li><a href={item.links.demo} target="_blank" rel="noopener noreferrer"
                      aria-label={`Open ${item.title} live demo in a new tab`}>
                      Live demo <ArrowUpRight size={16} aria-hidden="true" />
                    </a></li>
                  )}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
      <div className="mobile-notebook__track" ref={track} aria-hidden="true" style={{ '--notebook-pages': featured.length }} />
    </div>
  );
}
