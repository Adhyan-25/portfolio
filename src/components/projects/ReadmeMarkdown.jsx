import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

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
    // Diagrams are drawn by GitHub; here they would only show as source.
    pre: ({ children }) => (/\blanguage-mermaid\b/.test(children?.props?.className || '')
      ? <p><a href={`${repository}#readme`} target="_blank" rel="noopener noreferrer">View this diagram on GitHub</a></p>
      : <pre tabIndex={0} aria-label="Code sample">{children}</pre>),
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

export default function ReadmeMarkdown({ repository, content }) {
  return (
    <ReactMarkdown skipHtml remarkPlugins={[remarkGfm, readmeCaptions]} components={markdownComponents(repository)}>
      {content}
    </ReactMarkdown>
  );
}
