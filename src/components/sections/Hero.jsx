import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { profile } from '../../data/profile.js';

export default function Hero({ onOpenProject }) {
  return (
    <section id="top" className="hero" aria-labelledby="hero-name">
      <div className="hero__wash" aria-hidden="true" />
      <div className="container hero__layout">
        <div className="hero__copy">
          <p className="hero__role">{profile.role}</p>
          <h1 id="hero-name">{profile.name}</h1>
          <p className="hero__intro">I build local-first AI tools, dependable APIs, and interfaces that make them easy to use.</p>
          <div className="hero__actions">
            <a className="hero__primary" href="#live-work">
              View my work <ArrowDown size={17} aria-hidden="true" />
            </a>
            <a className="hero__secondary" href="#contact">Get in touch <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
        </div>
        <div className="hero__feature">
          <button className="hero__project" type="button" onClick={() => onOpenProject('halo')}>
            <span className="hero__project-art">
              <img src={`${import.meta.env.BASE_URL}project-previews/halo.webp`} width="960" height="600" decoding="async" alt="" />
            </span>
            <span className="hero__project-info">
              <span>
                <span className="hero__project-label">Featured project</span>
                <strong>HALO</strong>
              </span>
              <span className="hero__project-arrow" aria-hidden="true"><ArrowUpRight size={19} /></span>
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
