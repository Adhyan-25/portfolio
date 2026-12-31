import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { projects } from '../../data/projects.js';
import { projectUrl } from '../../utils/urls.js';
import ProjectCover from '../projects/ProjectCover.jsx';

export default function HeroPreview({ street, mounted }) {
  const { frame, shown, wanted, arrive, touring, toggleTour } = street;
  // Covers mount the first time their building is asked for, then stay decoded.
  const [opened, setOpened] = useState([shown]);
  const [ready, setReady] = useState({});
  const project = projects.find(({ slug }) => slug === shown);

  useEffect(() => {
    if (wanted && !opened.includes(wanted)) setOpened((slugs) => [...slugs, wanted]);
    else if (wanted !== shown && ready[wanted]) arrive(wanted);
  }, [wanted, shown, opened, ready, arrive]);

  if (!project) return null;
  const settle = (slug) => setReady((state) => ({ ...state, [slug]: true }));

  return (
    <div className="hero-preview" ref={frame} data-project={project.slug} style={{ '--hue': project.hue }}>
      <a className="hero-preview__link" href={projectUrl(project.slug)} aria-label={`${project.title}: ${project.subtitle ?? 'case study'}`}>
        <span className="hero-preview__screen browser-preview">
          {opened.map((slug) => (
            <span className="hero-preview__slide" key={slug} data-on={slug === shown || undefined} aria-hidden={slug !== shown}>
              <ProjectCover project={projects.find((item) => item.slug === slug)} loading="eager"
                sizes="(max-width: 60rem) 90vw, 34rem"
                onLoad={({ currentTarget }) => (currentTarget.decode?.() ?? Promise.resolve()).then(() => settle(slug), () => settle(slug))}
                onError={() => settle(slug)} />
            </span>
          ))}
        </span>
        <span className="hero-preview__caption">
          <strong>{project.title}</strong>
          <span>{project.subtitle}</span>
        </span>
      </a>
      <button type="button" className="hero-preview__tour" onClick={toggleTour} disabled={!mounted}
        aria-label={touring ? 'Pause the project tour' : 'Play the project tour'}>
        {touring ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
      </button>
    </div>
  );
}
