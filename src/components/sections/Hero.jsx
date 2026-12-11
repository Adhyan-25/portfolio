import { profile } from '../../data/profile.js';
import HeroProjects from './HeroProjects.jsx';
import { PixelWord, usePixelMotion } from './PixelTitle.jsx';

export default function Hero({ introReady }) {
  const [firstName, ...restOfName] = profile.name.split(' ');
  const { heading, scattering, pointerEvents, replay } = usePixelMotion(profile.name);
  return (
    <section id="top" className="hero" aria-labelledby="hero-title" data-enter>
      <div className="container wrap hero__layout">
        <div className="hero__copy">
          <div className="hero__name-motion" data-scattering={scattering} {...pointerEvents}>
            <h1 ref={heading} id="hero-title" aria-label={profile.name}>
              <span><PixelWord word={firstName} streamOffset={0} /></span>
              {restOfName.length > 0 && <span className="hero__name-accent"><PixelWord word={restOfName.join(' ')} streamOffset={180} /></span>}
            </h1>
            <button type="button" className="hero__name-trigger" aria-label="Replay name animation" onClick={replay} />
          </div>
          <p className="hero__role">{profile.role}</p>
        </div>

        <HeroProjects introReady={introReady} />

        <div className="hero__foot">
          <span>B.Tech student · Gurugram University</span>
        </div>
      </div>
    </section>
  );
}
