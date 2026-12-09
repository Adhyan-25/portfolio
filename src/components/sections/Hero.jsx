import { ArrowDown, ArrowUpRight, Cpu, Network, PanelsTopLeft } from 'lucide-react';
import { profile } from '../../data/profile.js';
import SignalSculpture from './SignalSculpture.jsx';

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
          <SignalSculpture />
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
