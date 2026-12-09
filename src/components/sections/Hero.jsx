import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { profile } from '../../data/profile.js';

export default function Hero() {
  return (
    <section id="top" className="editorial-hero" aria-labelledby="hero-title">
      <div className="container editorial-hero__grid">
        <div>
          <p className="editorial-kicker">Adhyan Negi / Developer portfolio</p>
          <h1 id="hero-title">Full-stack development, <em>with an AI focus.</em></h1>
          <p className="editorial-hero__intro">
            I’m a computer science student building tools with AI models, APIs and responsive web interfaces.
          </p>
          <div className="editorial-hero__actions">
            <a className="editorial-hero__primary" href="#selected-work">See selected work <ArrowDown size={17} aria-hidden="true" /></a>
            <a href={profile.contact.github.href} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={17} aria-hidden="true" /></a>
            <a href="#contact">Contact</a>
          </div>
        </div>
        <aside className="editorial-index" aria-label="Areas of work">
          <p className="editorial-kicker">Areas of work</p>
          <ol>
            <li><a href="#selected-work"><span>01</span> AI model routing</a></li>
            <li><a href="#projects"><span>02</span> APIs and backend systems</a></li>
            <li><a href="#skills"><span>03</span> Responsive web interfaces</a></li>
          </ol>
        </aside>
      </div>
    </section>
  );
}
