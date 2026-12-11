import { coverDimensions } from './BrowserPreview.jsx';

const gallerySizes = '(max-width: 46rem) 76vw, 26vw';

export default function ProjectCover({ project, loading = 'lazy', sizes = gallerySizes, onLoad, onError }) {
  if (!project.coverAlt) return null;

  const [width, height] = coverDimensions(project);
  const image = project.coverSrc || `/images/projects/${project.slug}.webp`;
  const canResize = !project.coverSrc;
  return (
    <img src={image} srcSet={canResize ? `/images/projects/${project.slug}-480.webp 480w, /images/projects/${project.slug}-800.webp 800w, ${image} 1280w` : undefined} sizes={sizes}
      alt={project.coverAlt} width={width} height={height} loading={loading} decoding="async"
      onLoad={onLoad} onError={onError} data-source="project" data-subject={project.title} />
  );
}
