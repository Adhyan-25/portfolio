import { hydrate, render } from 'preact';
import App from './App.jsx';
import { projectSlugFromPath } from './utils/urls.js';
import './styles/index.css';

async function start() {
  const root = document.getElementById('root');
  const projectSlug = projectSlugFromPath(location.pathname);
  const { default: Page } = projectSlug
    ? await import('./components/projects/ProjectPage.jsx')
    : await import('./Home.jsx');
  // Reloads can normalize a project URL to the homepage before startup.
  const prerendered = root.dataset.route === (projectSlug ?? 'home');
  if (!prerendered) root.replaceChildren();
  const mount = prerendered ? hydrate : render;
  mount(<App Page={Page} projectSlug={projectSlug} prerendered={prerendered} />, root);
  document.querySelector('.site-startup')?.remove();
}

start();
