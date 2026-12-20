import { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';

function readmeUrl(repository) {
  const path = new URL(repository).pathname.split('/').filter(Boolean);
  if (path.length < 2) return null;
  return `https://raw.githubusercontent.com/${path[0]}/${path[1]}/main/README.md`;
}

export default function ProjectReadme({ project }) {
  const source = readmeUrl(project.links?.repo);
  const [readme, setReadme] = useState({ status: 'loading', content: '' });
  const ReadmeMarkdown = readme.renderer;

  useEffect(() => {
    if (!source) {
      setReadme({ status: 'missing', content: '' });
      return undefined;
    }

    const controller = new AbortController();
    setReadme({ status: 'loading', content: '' });
    const markdown = fetch(source, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('README unavailable');
        return response.text();
      });
    Promise.all([markdown, import('./ReadmeMarkdown.jsx')])
      .then(([content, renderer]) => {
        if (controller.signal.aborted) return;
        setReadme({ status: 'ready', content, renderer: renderer.default });
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setReadme({ status: 'error', content: '' });
      });

    return () => controller.abort();
  }, [source]);

  return (
    <section className="project-readme" aria-labelledby="project-readme-title">
      <div className="project-readme__heading">
        <div>
          <h2 id="project-readme-title">README</h2>
        </div>
        {project.links?.repo && (
          <a className="btn btn--small" href={`${project.links.repo}/blob/main/README.md`} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={15} aria-hidden="true" />
            <span>Open on GitHub</span>
          </a>
        )}
      </div>

      <div className="project-readme__body" aria-live="polite">
        {readme.status === 'loading' && <p className="dim">Loading the project README…</p>}
        {readme.status === 'error' && (
          <p className="dim">The README could not be loaded. Use the GitHub link to read the project documentation.</p>
        )}
        {readme.status === 'missing' && <p className="dim">This project does not have a linked repository README.</p>}
        {readme.status === 'ready' && (
          <ReadmeMarkdown repository={project.links.repo} content={readme.content} />
        )}
      </div>
    </section>
  );
}
