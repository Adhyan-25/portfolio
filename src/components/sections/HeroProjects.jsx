import { useEffect, useRef, useState } from 'react';
import { featuredPreviewProjects as previews, initialPreviewProject } from '../../data/projects.js';
import BrowserPreview from '../projects/BrowserPreview.jsx';
import ProjectCover from '../projects/ProjectCover.jsx';
import InlineRecording from '../projects/InlineRecording.jsx';
import { projectUrl } from '../../utils/urls.js';

const intervalMs = 1500;
const hoverIntentMs = 380;
const initialProject = Math.max(0, previews.indexOf(initialPreviewProject));

export default function HeroProjects({ introReady, mounted }) {
  const [{ selected, previous }, setPresentation] = useState({ selected: initialProject, previous: null });
  const [requested, setRequested] = useState(initialProject);
  const [coverStatus, setCoverStatus] = useState({});
  const [loadGallery, setLoadGallery] = useState(false);
  const carousel = useRef(null);
  const hoverTimer = useRef(0);
  const playedRecordings = useRef(null);
  playedRecordings.current ??= new Set();
  const [inView, setInView] = useState(() => !import.meta.env.SSR && !('IntersectionObserver' in window));
  const [motionOK, setMotionOK] = useState(() => !import.meta.env.SSR && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [pinned, setPinned] = useState(false);
  const [hoverPreview, setHoverPreview] = useState(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(() => !import.meta.env.SSR && document.visibilityState === 'visible');
  const [announcement, setAnnouncement] = useState('');
  const project = previews[selected];
  const previewIndex = hoverPreview ?? requested;
  const playing = requested === selected && introReady && inView && motionOK && !pinned && !hovered && !focused && visible && previews.length > 1;

  useEffect(() => {
    // The first cover can finish before hydration attaches its load listener.
    // Let scripts and the first image start before fetching the other slides.
    const first = carousel.current.querySelectorAll('.hero-projects__slide')[initialProject]?.querySelector('img');
    if (first?.complete) {
      setCoverStatus(status => ({ ...status, [initialProject]: first.naturalWidth ? 'ready' : 'unavailable' }));
    }
    setLoadGallery(true);
  }, []);

  useEffect(() => {
    if (!carousel.current || !('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting && entry.intersectionRatio >= 0.2);
    }, { threshold: 0.2 });
    observer.observe(carousel.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setMotionOK(!preference.matches);
    const updateVisibility = () => setVisible(document.visibilityState === 'visible');
    preference.addEventListener?.('change', updatePreference);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => {
      preference.removeEventListener?.('change', updatePreference);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (!coverStatus[previewIndex]) return;
    setPresentation((current) => current.selected === previewIndex ? current : { selected: previewIndex, previous: current.selected });
  }, [coverStatus, previewIndex]);

  useEffect(() => {
    if (!playing) return undefined;
    const timer = window.setTimeout(() => setRequested((index) => (index + 1) % previews.length), intervalMs);
    return () => window.clearTimeout(timer);
  }, [playing, selected]);

  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);


  if (!project) return null;

  const cancelHover = () => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = 0;
  };

  const previewOnHover = (event, index) => {
    cancelHover();
    if (event.pointerType !== 'mouse' || index === previewIndex) return;
    const picker = event.currentTarget;
    hoverTimer.current = window.setTimeout(() => {
      hoverTimer.current = 0;
      if (document.visibilityState === 'visible' && picker.matches(':hover')) setHoverPreview(index);
    }, hoverIntentMs);
  };

  const choose = (index) => {
    cancelHover();
    setHoverPreview(null);
    setRequested(index);
    setPinned(true);
    setAnnouncement(`Showing ${previews[index].title}. Automatic cycling is paused.`);
  };

  const leavePreview = () => {
    cancelHover();
    setHovered(false);
    setHoverPreview(null);
  };

  const focusPreview = (event) => {
    const keyboard = event.target.matches(':focus-visible');
    setFocused(keyboard);
    if (keyboard) {
      cancelHover();
      setHoverPreview(null);
    }
  };

  return (
    <section
      className="hero-projects"
      ref={carousel}
      aria-label="Featured project slideshow"
      data-playing={playing}
      onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHovered(true); }}
      onPointerLeave={leavePreview}
      onPointerDownCapture={() => setFocused(false)}
      onFocus={focusPreview}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <div className="hero-projects__toolbar">
        <div className="hero-projects__picker" role="group" aria-label="Choose a project preview" aria-description="Selecting a project stops automatic cycling.">
          {previews.map((item, index) => (
            <button
              key={item.slug}
              style={{ '--preview-index': index }}
              type="button"
              disabled={!mounted}
              aria-pressed={selected === index}
              aria-controls="hero-project-preview"
              onPointerEnter={(event) => previewOnHover(event, index)}
              onPointerLeave={cancelHover}
              onPointerCancel={cancelHover}
              onPointerDown={cancelHover}
              onClick={() => choose(index)}
            >
              {item.title}
            </button>
          ))}
        </div>
      </div>

      <div id="hero-project-preview" aria-live="off">
        <a
          className="hero-projects__link"
          href={projectUrl(project.slug)}
          aria-label={`Explore ${project.title}`}
        >
          <div className="hero-projects__stage" data-project={project.slug} data-transition={previous !== null}>
            {previews.map((item, index) => (
              <div
                className="hero-projects__slide"
                key={item.slug}
                data-active={index === selected}
                data-previous={index === previous}
                data-status={coverStatus[index]}
                aria-hidden={index !== selected}
              >
                <BrowserPreview project={item} className="hero-projects__image">
                  {(index === initialProject || loadGallery || index === previewIndex) && <ProjectCover
                    project={item}
                    loading={index === initialProject || index === previewIndex ? 'eager' : 'lazy'}
                    sizes="(max-width: 53rem) 80vw, 42vw"
                    onLoad={({ currentTarget }) => {
                      const markReady = () => setCoverStatus((status) => ({ ...status, [index]: 'ready' }));
                      if (currentTarget.decode) currentTarget.decode().then(markReady, markReady);
                      else markReady();
                    }}
                    onError={() => setCoverStatus((status) => ({ ...status, [index]: 'unavailable' }))}
                  />}
                  {coverStatus[index] === 'unavailable' && <span>Preview unavailable</span>}
                  {item.preview?.kind === 'recording' && pinned && introReady && visible && inView
                    && index === selected && index === requested && index === previewIndex && (
                      <InlineRecording recording={item.preview} played={playedRecordings.current} />
                  )}
                </BrowserPreview>
              </div>
            ))}
          </div>
        </a>
      </div>

      <span className="sr-only" aria-live="polite">{announcement}</span>
    </section>
  );
}
