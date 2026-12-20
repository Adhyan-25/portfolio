import { ArrowUpRight } from 'lucide-react';
import { featuredPreviewProjects as featured } from '../../../data/projects.js';
import { projectUrl } from '../../../utils/urls.js';
import ProjectCover from '../ProjectCover.jsx';
import BrowserPreview from '../BrowserPreview.jsx';
import { PixelHeadingText } from '../../sections/PixelTitle.jsx';
import { NotebookEmbroidery } from './NotebookArtwork.jsx';
import { useMobileNotebook } from './useMobileNotebook.js';

export default function MobileNotebook() {
  const { runway, stage, track } = useMobileNotebook();

  return (
    <div className="mobile-notebook__runway" ref={runway}>
      <div className="mobile-notebook" ref={stage} role="group" aria-label="Highlighted projects notebook">
        <div id="mobile-notebook-page" className="mobile-notebook__page" data-page="cover">
          <div className="mobile-notebook__face mobile-notebook__cover" data-face="rest">
            <NotebookEmbroidery mobile />
            <h3 className="mobile-notebook__title">
              <PixelHeadingText text="Highlighted Projects" />
            </h3>
          </div>
          {featured.map((item) => (
            <div key={item.slug} className="mobile-notebook__face mobile-notebook__leaf"
              data-face="hidden" data-project={item.slug} inert="">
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
              <span className="mobile-notebook__shadow" aria-hidden="true" />
            </div>
          ))}
        </div>
      </div>
      <div className="mobile-notebook__track" ref={track} aria-hidden="true" style={{ '--notebook-pages': featured.length }} />
    </div>
  );
}
