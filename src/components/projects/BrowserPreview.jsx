export function coverDimensions(project) {
  return [project.coverWidth ?? 1280, project.coverHeight ?? 800];
}

export default function BrowserPreview({ project, className = '', children }) {
  const [width, height] = coverDimensions(project);
  const address = project.links?.demo ? new URL(project.links.demo).hostname : project.title;

  return (
    <div className={(`browser-preview ${className}`).trim()} style={{ '--preview-aspect': width / height }}>
      <div className="browser-preview__chrome" aria-hidden="true">
        <span className="browser-preview__dots"><i /><i /><i /></span>
        <span className="browser-preview__address">{address}</span>
      </div>
      <div className="browser-preview__surface">{children}</div>
    </div>
  );
}
