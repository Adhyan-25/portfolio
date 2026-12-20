import { renderToString } from 'preact-render-to-string';
import App from '../src/App.jsx';
import Home from '../src/Home.jsx';
import ProjectPage from '../src/components/projects/ProjectPage.jsx';

export function renderPage(slug) {
  return renderToString(<App Page={slug ? ProjectPage : Home} projectSlug={slug} prerendered />);
}
