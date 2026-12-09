import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ExternalLink } from 'lucide-react';

function readmeUrl(repository) {
  const path = new URL(repository).pathname.split('/').filter(Boolean);
  if (path.length < 2) return null;
  return `https://raw.githubusercontent.com/${path[0]}/${path[1]}/main/README.md`;
}

function isAbsoluteUrl(value) {
  return /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(value || '');
}

function markdownComponents(repository) {
  const { owner, name } = new URL(repository).pathname.split('/').filter(Boolean).reduce(
    (parts, value, index) => ({ ...parts, [index === 0 ? 'owner' : 'name']: value }),
    {},
  );
  const githubBase = `https://github.com/${owner}/${name}/blob/main/`;
  const rawBase = `https://raw.githubusercontent.com/${owner}/${name}/main/`;
  const githubUrl = (value) => (isAbsoluteUrl(value) ? value : new URL((value || '').replace(/^\.\//, ''), githubBase).href);
  const rawUrl = (value) => (isAbsoluteUrl(value) ? value : new URL((value || '').replace(/^\.\//, ''), rawBase).href);

  return {
    a: ({ children, href }) => (
      <a href={githubUrl(href)} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    ),
    img: ({ alt, src }) => (
      <img src={rawUrl(src)} alt={alt || ''} loading="lazy" />
    ),
    table: ({ children }) => (
      <div className="project-readme__table-wrap">
        <table>{children}</table>
      </div>
    ),
  };
}

export default function ProjectReadme({ project }) {
  const source = project.links?.repo ? readmeUrl(project.links.repo) : null;
  const [requested, setRequested] = useState(false);
  const [readme, setReadme] = useState({ status: 'loading', content: '' });

  useEffect(() => {
    if (!requested) return undefined;

    if (!source) {
      setReadme({ status: 'missing', content: '' });
      return undefined;
    }

    const controller = new AbortController();
    setReadme({ status: 'loading', content: '' });
    fetch(source, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('README unavailable');
        return response.text();
      })
      .then((content) => setReadme({ status: 'ready', content }))
      .catch((error) => {
        if (error.name !== 'AbortError') setReadme({ status: 'error', content: '' });
      });

    return () => controller.abort();
  }, [requested, source]);

  return (
    <section className="project-readme" aria-labelledby="project-readme-title">
      <div className="project-readme__heading">
        <div>
          <p className="section__prompt"><span className="section__sigil">$</span> project documentation</p>
          <h2 id="project-readme-title">README</h2>
        </div>
        {project.links?.repo && (
          <a className="btn btn--small" href={`${project.links.repo}/blob/main/README.md`} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={15} aria-hidden="true" />
            <span>Open on GitHub</span>
          </a>
        )}
      </div>

      <details className="project-readme__disclosure" onToggle={(event) => {
        if (event.currentTarget.open) setRequested(true);
      }}>
        <summary>Read the full README</summary>
        <div className="project-readme__body" aria-live="polite">
          {readme.status === 'loading' && <p className="dim">Loading the project README…</p>}
          {readme.status === 'error' && (
            <p className="dim">The README could not be loaded. Use the GitHub link to read the project documentation.</p>
          )}
          {readme.status === 'missing' && <p className="dim">This project does not have a linked repository README.</p>}
          {readme.status === 'ready' && (
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents(project.links?.repo)}>
              {readme.content}
            </ReactMarkdown>
          )}
        </div>
      </details>
    </section>
  );
}
