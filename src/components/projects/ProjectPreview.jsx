import { useState } from 'react';
import BrowserPreview, { coverDimensions } from './BrowserPreview.jsx';

export default function ProjectPreview({ project }) {
  const [active, setActive] = useState(null);
  const preview = project.preview;
  const recording = preview?.kind === 'recording' ? preview : null;
  const demo = project.links?.demo;
  const embedded = demo && preview?.kind !== 'link' && preview?.embed !== false;
  if (!recording && !embedded) return null;

  const [coverWidth, coverHeight] = coverDimensions(project);
  const width = recording?.width ?? coverWidth;
  const height = recording?.height ?? coverHeight;
  const recordingProject = { ...project, coverWidth: width, coverHeight: height };
  const isRecording = active === 'recording';
  const isEmbedded = active === 'embed';
  const title = recording && embedded ? 'Project preview' : recording ? 'Recorded walkthrough' : preview?.title ?? 'Live preview';
  const toggle = mode => setActive(active === mode ? null : mode);

  return (
    <section className="project-page__preview" aria-labelledby="project-preview-title">
      <div className="project-page__section-heading">
        <h2 id="project-preview-title">{title}</h2>
        <div className="project-page__preview-actions">
          {recording && (
            <button className="btn btn--ghost" type="button" aria-expanded={isRecording} aria-controls="project-preview"
              onClick={() => toggle('recording')}>{isRecording ? 'Stop walkthrough' : 'Play walkthrough'}</button>
          )}
          {embedded && (
            <button className="btn btn--ghost" type="button" aria-expanded={isEmbedded} aria-controls="project-preview"
              onClick={() => toggle('embed')}>{isEmbedded ? 'Hide embedded demo' : 'Load embedded demo'}</button>
          )}
          <a className="btn btn--ghost" href={embedded ? demo : recording.src} target="_blank" rel="noopener noreferrer">
            {embedded ? 'Open live site' : 'Open recording'}
          </a>
        </div>
      </div>
      <div id="project-preview" className={isRecording ? "project-page__recording" : "project-page__frame-wrap"} hidden={!active}>
        {isRecording && (
          <BrowserPreview project={recordingProject}>
            <img src={recording.src} width={width} height={height} alt={recording.alt ?? project.coverAlt} decoding="async" />
          </BrowserPreview>
        )}
        {isEmbedded && (
          <BrowserPreview project={project} className="project-page__live-window">
            <iframe className="project-page__frame" src={demo} title={project.title + " preview"}
              allow="clipboard-write" referrerPolicy="strict-origin-when-cross-origin" />
          </BrowserPreview>
        )}
      </div>
    </section>
  );
}
