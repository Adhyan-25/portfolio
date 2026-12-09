import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { profile } from '../../data/profile.js';

const sections = [
  ['01', 'HALO', 'halo'],
  ['02', 'MagicMarket', 'magicmarket'],
  ['03', 'GuideHub', 'guidehub'],
  ['04', 'APIGuard', 'apiguard'],
];

export default function Hero() {
  return (
    <section id="top" className="editorial-hero chapters-hero" aria-labelledby="hero-title">
      <div className="chapters-hero__field" aria-hidden="true" />
      <div className="container editorial-hero__grid">
        <div className="chapters-hero__copy">
          <p className="editorial-kicker editorial-hero__eyebrow">Developer portfolio <span aria-hidden="true">/</span> AI &amp; full stack</p>
          <h1 id="hero-title"><span className="chapters-name-line"><span>Adhyan</span></span>{' '}<span className="chapters-name-line"><em>Negi.</em></span></h1>
          <p className="editorial-hero__intro">
            I build with AI models, APIs and the web, from local-first model routing to search tools with cited answers.
          </p>
          <div className="editorial-hero__actions">
            <a className="editorial-hero__primary" href="#selected-work">See selected work <ArrowDown size={17} aria-hidden="true" /></a>
            <a href={profile.contact.github.href} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={17} aria-hidden="true" /></a>
            <a href="#contact">Contact</a>
          </div>
        </div>
        <nav className="chapters-index" aria-label="Featured project chapters">
          <p className="editorial-kicker">Selected work / 01–04</p>
          <ol>
            {sections.map(([number, title, slug]) => <li key={slug}>
              <a href={'#chapter-' + slug}><span>{number}</span>{title}<ArrowDown size={15} aria-hidden="true" /></a>
            </li>)}
          </ol>
        </nav>
      </div>
    </section>
  );
}
