import { ArrowDown } from 'lucide-react';
import { profile } from '../../data/profile.js';

export default function Hero() {
  return (
    <section id="top" className="hero" aria-labelledby="hero-name">
      <div className="hero__wash" aria-hidden="true" />
      <div className="container hero__layout">
        <h1 id="hero-name">{profile.name}</h1>
        <p className="hero__role">{profile.role}</p>
        <a className="hero__primary" href="#live-work">
          View work <ArrowDown size={16} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
