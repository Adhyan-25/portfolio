import { ArrowDown, ArrowUpRight, Cpu, Network, PanelsTopLeft } from 'lucide-react';
import { profile } from '../../data/profile.js';

export default function Hero() {
  return (
    <section id="top" className="editorial-hero" aria-labelledby="hero-title">
      <div className="container editorial-hero__grid">
        <div>
          <p className="editorial-kicker editorial-hero__eyebrow">Developer portfolio <span aria-hidden="true">/</span> AI &amp; full stack</p>
          <h1 id="hero-title">Adhyan <em>Negi.</em></h1>
          <p className="editorial-hero__intro">
            I build with AI models, APIs and the web, from local-first model routing to search tools with cited answers.
          </p>
          <div className="editorial-hero__actions">
            <a className="editorial-hero__primary" href="#selected-work">See selected work <ArrowDown size={17} aria-hidden="true" /></a>
            <a href={profile.contact.github.href} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={17} aria-hidden="true" /></a>
            <a href="#contact">Contact</a>
          </div>
        </div>
        <aside className="editorial-index" aria-label="Explore by area">
          <div className="editorial-index__caption">
            <span className="editorial-kicker">Work map</span><span aria-hidden="true">AN / 01</span>
          </div>
          <svg className="editorial-map" viewBox="0 0 380 170" aria-hidden="true" focusable="false">
            <ellipse cx="190" cy="82" rx="147" ry="60" transform="rotate(-15 190 82)" />
            <ellipse cx="190" cy="82" rx="147" ry="60" transform="rotate(15 190 82)" />
            <path className="editorial-map__route" d="M34 115H90L143 82H190L247 37H345M190 82L249 129H325" />
            <circle className="editorial-map__node" cx="34" cy="115" r="4" />
            <circle className="editorial-map__node" cx="345" cy="37" r="4" />
            <circle className="editorial-map__node" cx="325" cy="129" r="4" />
            <circle className="editorial-map__center" cx="190" cy="82" r="22" />
            <text x="190" y="87" textAnchor="middle">AN</text>
          </svg>
          <ol>
            <li><a href="#selected-work"><Cpu size={16} aria-hidden="true" />AI model routing <ArrowUpRight size={14} aria-hidden="true" /></a></li>
            <li><a href="#projects"><Network size={16} aria-hidden="true" />APIs and backend <ArrowUpRight size={14} aria-hidden="true" /></a></li>
            <li><a href="#skills"><PanelsTopLeft size={16} aria-hidden="true" />Web interfaces <ArrowUpRight size={14} aria-hidden="true" /></a></li>
          </ol>
        </aside>
      </div>
    </section>
  );
}
