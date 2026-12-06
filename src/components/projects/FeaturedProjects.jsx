import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { projects } from '../../data/projects.js';
import ScrollReveal from './ScrollReveal.jsx';

function previewUrl(url, theme) {
  const preview = new URL(url);
  preview.searchParams.set('theme', theme);
  return preview.toString();
}

function ProjectPreview({ project, theme }) {
  const src = previewUrl(project.links.demo, theme);
  const [loadedUrl, setLoadedUrl] = useState('');
  const loaded = loadedUrl === src;

  return (
    <div className="home-project__screen">
      <iframe
        key={src}
        className={loaded ? 'is-loaded' : ''}
        src={src}
        title={`${project.title} website preview`}
        loading="lazy"
        tabIndex={-1}
        sandbox="allow-scripts allow-same-origin allow-forms"
        onLoad={() => setLoadedUrl(src)}
      />
      <div className={`home-project__loading${loaded ? ' is-ready' : ''}`} aria-hidden="true">
        <span className="home-project__load-line" />
        <span>{loadedUrl ? `Switching to ${theme} preview…` : 'Loading live preview…'}</span>
      </div>
      <span className="home-project__open">Open live preview <ArrowUpRight size={14} /></span>
    </div>
  );
}

export default function FeaturedProjects({ onSelectProject, theme }) {
  const featured = projects.filter((project) => project.featured && project.links?.demo);

  if (!featured.length) return null;

  return (
    <section className="home-projects" aria-labelledby="home-projects-title">
      <div className="container">
        <ScrollReveal className="home-projects__heading">
          <div>
            <p className="section__prompt"><span className="section__sigil">$</span> open live demos</p>
            <h2 id="home-projects-title">Live projects</h2>
          </div>
          <a className="home-projects__all" href="#projects">Explore project details <ArrowUpRight size={15} aria-hidden="true" /></a>
        </ScrollReveal>
        <div className="home-projects__grid">
          {featured.map((project) => (
            <ScrollReveal className="home-project-reveal" key={project.slug}>
              <div className="home-project">
                <a
                  className="home-project__demo-link"
                  href={project.links.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${project.title} live preview in a new tab`}
                >
                  <div className="home-project__window" aria-hidden="true">
                    <div className="home-project__bar">
                      <span className="home-project__lights"><i /><i /><i /></span>
                      <span className="home-project__address">{new URL(project.links.demo).hostname}</span>
                      <ArrowUpRight size={14} />
                    </div>
                    <ProjectPreview project={project} theme={theme} />
                  </div>
                  <span className="home-project__title">{project.title}</span>
                  <span className="home-project__subtitle">{project.subtitle}</span>
                  <span className="home-project__peek" aria-hidden="true">{project.description}</span>
                </a>
                <a
                  className="home-project__details"
                  href="#projects"
                  onClick={() => onSelectProject(project.slug)}
                >
                  View project details <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
