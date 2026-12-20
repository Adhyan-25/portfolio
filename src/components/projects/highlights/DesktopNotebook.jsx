import { ArrowUpRight } from 'lucide-react';
import { featuredPreviewProjects as featured } from '../../../data/projects.js';
import { projectUrl } from '../../../utils/urls.js';
import { NotebookArtwork } from './NotebookArtwork.jsx';
import { useDesktopNotebook } from './useDesktopNotebook.js';

export default function DesktopNotebook({ activeIndex, chapters }) {
  const project = featured[activeIndex];
  const reel = useDesktopNotebook(chapters);

  return (
    <div className="work-story__reel" ref={reel}>
      <NotebookArtwork />
      <ul className="work-story__reel-links work-card__links">
        <li><a className="work-card__label" tabIndex={-1} href={projectUrl(project.slug)} aria-label={`Read more about ${project.title}`}>
          Read more <ArrowUpRight size={16} aria-hidden="true" />
        </a></li>
        {project.links?.demo && (
          <li><a tabIndex={-1} href={project.links.demo} target="_blank" rel="noopener noreferrer"
            aria-label={`Open ${project.title} live demo in a new tab`}>Live demo <ArrowUpRight size={16} aria-hidden="true" /></a></li>
        )}
      </ul>
    </div>
  );
}
