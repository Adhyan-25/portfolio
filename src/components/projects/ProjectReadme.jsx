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

function readmeCaptions() {
  return (tree) => {
    function walk(node) {
      if (!node.children) return;
      const children = node.children;
      for (let index = 0; index + 2 < children.length; index += 1) {
        const [open, caption, close] = children.slice(index, index + 3);
        if (open.type === 'html' && open.value.trim() === '<sub>' && caption.type === 'text'
          && close.type === 'html' && close.value.trim() === '</sub>') {
          // Preserve plain-text captions before raw GitHub HTML is skipped.
          children.splice(index, 3, {
            type: 'emphasis',
            data: { hName: 'small', hProperties: { className: ['project-readme__caption'] } },
            children: [caption],
          });
        }
      }
      children.forEach(walk);
    }
    walk(tree);
  };
}

function ReadmeImage({ alt = '', src }) {
  const [failedSrc, setFailedSrc] = useState(null);
  if (!src || failedSrc === src) {
    return alt ? <span className="project-readme__image-fallback">{alt}</span> : null;
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailedSrc(src)} />;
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
    h1: ({ children }) => <h3>{children}</h3>,
    h2: ({ children }) => <h3>{children}</h3>,
    h3: ({ children }) => <h4>{children}</h4>,
    h4: ({ children }) => <h5>{children}</h5>,
    h5: ({ children }) => <h6>{children}</h6>,
    pre: ({ children }) => <pre tabIndex={0} aria-label="Code sample">{children}</pre>,
    a: ({ children, href }) => (
      <a href={githubUrl(href)} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    ),
    img: ({ alt, src }) => <ReadmeImage alt={alt} src={src ? rawUrl(src) : undefined} />,
    table: ({ children }) => (
      <div className="project-readme__table-wrap" tabIndex={0} role="region" aria-label="Scrollable table">
        <table>{children}</table>
      </div>
    ),
  };
}

export default function ProjectReadme({ project }) {
  const source = readmeUrl(project.links?.repo);
  const [readme, setReadme] = useState({ status: 'loading', content: '' });

  useEffect(() => {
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
          <ReactMarkdown skipHtml remarkPlugins={[remarkGfm, readmeCaptions]} components={markdownComponents(project.links?.repo)}>
            {readme.content}
          </ReactMarkdown>
        )}
      </div>
    </section>
  );
}
