import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { featuredPreviewProjects as featured } from '../../../data/projects.js';
import { projectUrl } from '../../../utils/urls.js';
import ProjectCover from '../ProjectCover.jsx';
import BrowserPreview, { coverDimensions } from '../BrowserPreview.jsx';

const tallestPreviewAspect = Math.min(1280 / 800, ...featured.map((project) => {
  const [width, height] = coverDimensions(project);
  return width / height;
}));

export default function StoryPreview({ activeIndex }) {
  const [status, setStatus] = useState({});
  const [{ shown, previous }, setDisplay] = useState({ shown: activeIndex, previous: null });
  const project = featured[shown];

  useEffect(() => {
    if (!status[activeIndex]) return;
    setDisplay((display) => display.shown === activeIndex ? display : { shown: activeIndex, previous: display.shown });
  }, [activeIndex, status]);

  function markCover(index, value) {
    setStatus((current) => current[index] === value ? current : { ...current, [index]: value });
  }

  return (
    <div className="work-story__stage" style={{ '--story-preview-aspect': tallestPreviewAspect }} data-project={project.slug} data-direction={previous === null ? undefined : shown < previous ? 'backward' : 'forward'}>
      <a className="work-story__link" href={projectUrl(project.slug)} tabIndex={-1}
        aria-label={`Read more about ${project.title}`}>
        <div className="work-story__frame" data-status={status[shown] ?? 'loading'}>
          {featured.map((item, index) => {
            const state = status[index] ?? 'loading';
            return (
              <div className="work-story__slide" key={item.slug}
                style={{ '--story-preview-image': 'url("' + (item.coverSrc ?? '/images/projects/' + item.slug + '-480.webp') + '")' }}
                data-active={index === shown} data-previous={index === previous}
                data-status={state} aria-hidden={index !== shown}>
                <BrowserPreview project={item} className="work-preview-window">
                  <ProjectCover project={item} sizes="46vw"
                    onLoad={({ currentTarget }) => {
                      const ready = () => markCover(index, 'ready');
                      if (currentTarget.decode) currentTarget.decode().then(ready, ready);
                      else ready();
                    }}
                    onError={() => markCover(index, 'unavailable')} />
                  {state !== 'ready' && (
                    <span className="work-story__loading" aria-hidden="true">
                      {state === 'loading' ? 'Loading preview.' : 'Preview unavailable'}
                    </span>
                  )}
                </BrowserPreview>
                <div className="work-story__caption">
                  <span className="work-story__label">{item.title} <ArrowRight size={16} aria-hidden="true" /></span>
                </div>
              </div>
            );
          })}
        </div>
      </a>
    </div>
  );
}
