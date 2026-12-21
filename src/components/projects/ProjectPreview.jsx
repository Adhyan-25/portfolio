import BrowserPreview from './BrowserPreview.jsx';
import ProjectCover from './ProjectCover.jsx';
import InlineRecording from './InlineRecording.jsx';

export default function ProjectPreview({ project }) {
  if (project.preview?.kind !== 'recording') return null;
  return (
    <section className="project-page__preview" aria-labelledby="project-preview-title">
      <div className="project-page__section-heading">
        <h2 id="project-preview-title">Project in action</h2>
      </div>
      <div className="project-page__recording">
        <BrowserPreview project={project}>
          <ProjectCover project={project} sizes="(max-width: 50rem) 90vw, 47rem" />
          <InlineRecording recording={project.preview} />
        </BrowserPreview>
      </div>
    </section>
  );
}
