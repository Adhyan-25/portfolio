import { useEffect, useRef } from 'react';
import { profile } from '../../data/profile.js';
import { featuredPreviewProjects } from '../../data/projects.js';
import { projectUrl } from '../../utils/urls.js';
import { building } from '../city/buildings.js';
import { Building, Sky } from '../city/City.jsx';
import HeroPreview from './HeroPreview.jsx';
import { useHeroStreet } from './useHeroStreet.js';
import { PixelWord } from './PixelTitle.jsx';
import { usePixelMotion } from './usePixelMotion.js';

const reducedMotion = '(prefers-reduced-motion: reduce)';

function stopNameReveal(event) {
  if (event.animationName !== 'hero-name-uncover') return;
  const name = event.currentTarget.closest('.hero__name-motion');
  if (!name) return;
  name.dataset.nameInitialPlayed = 'true';
  delete name.dataset.nameReplay;
}

function NameWord({ word, accent = false, last = false }) {
  return (
    <span className={accent ? 'hero__word-layer hero__name-accent' : 'hero__word-layer'}>
      <span className="hero__name-mask" onAnimationEnd={last ? stopNameReveal : undefined}>
        <PixelWord word={word} />
      </span>
      <span className="hero__stream-flecks" aria-hidden="true" />
    </span>
  );
}

function playNameReveal(name) {
  if (!name || name.dataset.nameReplay === 'true') return;
  delete name.dataset.nameArmed;
  name.dataset.nameInitialPlayed = 'true';
  name.dataset.nameReplay = 'true';
}

export default function Hero({ introReady, mounted }) {
  const street = useHeroStreet(introReady);
  const [firstName, ...restOfName] = profile.name.split(' ');
  const { heading, clear, pointerEvents } = usePixelMotion(profile.name);
  const hero = useRef(null);
  const nameMotion = useRef(null);
  const lastNameTouch = useRef(-Infinity);

  useEffect(() => {
    if (!introReady || !hero.current || !nameMotion.current || !('IntersectionObserver' in window)) return undefined;
    const name = nameMotion.current;
    const section = hero.current;
    const media = window.matchMedia(reducedMotion);
    let entranceObserver;
    let leaveObserver;
    let armed = false;

    function syncPreference() {
      entranceObserver?.disconnect();
      leaveObserver?.disconnect();
      armed = false;
      delete name.dataset.nameArmed;
      delete name.dataset.nameReplay;
      if (media.matches) {
        name.dataset.nameInitialPlayed = 'true';
        return;
      }

      const top = document.querySelector('.site-header')?.offsetHeight ?? 64;
      leaveObserver = new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio > 0.16 || entry.boundingClientRect.top >= 0) return;
        armed = true;
        name.dataset.nameInitialPlayed = 'true';
        name.dataset.nameArmed = 'true';
        delete name.dataset.nameReplay;
      }, { threshold: [0, 0.16] });
      entranceObserver = new IntersectionObserver(([entry]) => {
        if (!armed || !entry.isIntersecting || entry.intersectionRatio < 0.12) return;
        armed = false;
        playNameReveal(name);
      }, { rootMargin: `-${top}px 0px 0px 0px`, threshold: 0.12 });
      leaveObserver.observe(section);
      entranceObserver.observe(name);
    }

    syncPreference();
    media.addEventListener('change', syncPreference);
    return () => {
      entranceObserver?.disconnect();
      leaveObserver?.disconnect();
      media.removeEventListener('change', syncPreference);
    };
  }, [introReady]);

  return (
    <section ref={hero} id="top" className="hero" aria-labelledby="hero-title" data-enter>
      <Sky />
      <div className="container hero__layout">
        <div className="hero__copy">
          <div ref={nameMotion} className="hero__name-motion" {...pointerEvents}
            onTouchStart={() => { lastNameTouch.current = performance.now(); }}
            onContextMenu={(event) => {
              const { pointerType, sourceCapabilities } = event.nativeEvent;
              const touchMenu = pointerType === 'touch' || sourceCapabilities?.firesTouchEvents;
              // Older Safari sends a MouseEvent without input metadata on long press.
              const legacyTouchMenu = !pointerType && !sourceCapabilities
                && performance.now() - lastNameTouch.current < 2000
                && window.matchMedia('(pointer: coarse)').matches;
              if (touchMenu || legacyTouchMenu) event.preventDefault();
            }}>
            <h1 ref={heading} id="hero-title" aria-label={profile.name}>
              <NameWord word={firstName} last={restOfName.length === 0} />
              {restOfName.length > 0 && <NameWord word={restOfName.join(' ')} accent last />}
            </h1>
            <button type="button" className="hero__name-trigger" aria-label="Replay name animation" onClick={(event) => {
              if (event.detail !== 0 || window.matchMedia(reducedMotion).matches) return;
              clear();
              playNameReveal(nameMotion.current);
            }} />
          </div>
          <p className="hero__role">{profile.role}</p>
          {profile.about.map((line) => <p className="hero__intro" key={line}>{line}</p>)}
          <div className="hero__actions">
            <a className="btn btn--primary" href="#projects">See my work</a>
            <a className="btn" href={profile.contact.email.href}>Email me</a>
          </div>
        </div>
        <HeroPreview street={street} mounted={mounted} />
      </div>

      <nav className="street" aria-label="Projects">
        <ul className="street__row" ref={street.row} onPointerDown={street.pause}>
          {featuredPreviewProjects.map((project, index) => (
            <li key={project.slug} style={{ '--i': index, '--t': building(project.slug).height }}>
              <a className="street__link" href={projectUrl(project.slug)} data-lit={street.shown === project.slug || undefined}
                {...street.address(project.slug)}>
                <span className="street__sign">{project.title}</span>
                <Building slug={project.slug} />
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="pavement" aria-hidden="true" />
    </section>
  );
}
