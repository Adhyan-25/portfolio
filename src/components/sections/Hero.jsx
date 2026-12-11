import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { profile } from '../../data/profile.js';
import HeroProjects from './HeroProjects.jsx';

const pixelFont = {
  A: '01110/11011/11011/11111/11011/11011/11011',
  D: '11110/11011/11011/11011/11011/11011/11110',
  H: '11011/11011/11011/11111/11011/11011/11011',
  Y: '11011/11011/11011/01110/00100/00100/00100',
  N: '11001/11001/11101/11111/11011/11011/11011',
  E: '11111/11000/11000/11110/11000/11000/11111',
  G: '01111/11000/11000/11011/11011/11011/01111',
  I: '111/010/010/010/010/010/111',
};

const shards = [[0, 0], [0.5, 0], [0, 0.5], [0.5, 0.5]];

function PixelWord({ word }) {
  const letters = [...word.toUpperCase()];
  if (letters.some((letter) => letter !== ' ' && !pixelFont[letter])) return word;

  let left = 0;
  const shapes = letters.map((letter) => {
    const x = left;
    if (letter === ' ') {
      left += 3;
      return null;
    }
    const rows = pixelFont[letter].split('/');
    left += rows[0].length + 1;
    return (
      <g key={x} transform={'translate(' + x + ' 0)'}>
        {rows.map((row, y) => [...row].map((pixel, column) => pixel === '1' && shards.map(([sx, sy], index) => {
          const seed = (x + column) * 31 + y * 17 + index * 59;
          const angle = (seed % 19) * (2 * Math.PI / 19);
          const distance = 0.53 + (seed % 7) * 0.075;
          return (
            <rect key={y + '-' + column + '-' + index} className="hero__name-pixel" x={column + sx} y={y + sy} width="0.5" height="0.5" data-pixel-x={x + column + sx + 0.25} data-pixel-y={y + sy + 0.25}
              style={{ '--tile-x': (Math.cos(angle) * distance).toFixed(3), '--tile-y': (Math.sin(angle) * distance).toFixed(3), '--tile-delay': (seed % 6) * 9 + 'ms' }} />
          );
        })))}
      </g>
    );
  });

  return (
    <>
      <span className="sr-only">{word}</span>
      <svg className="hero__pixel-word" viewBox={'0 0 ' + (left - 1) + ' 7'} width={left - 1} height="7"
        preserveAspectRatio="xMinYMid meet" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
        {shapes}
      </svg>
    </>
  );
}

const brushRadius = 4.5;

function stopPixelRipples(animations) {
  animations.forEach((animation) => animation.cancel());
  animations.clear();
}

function scatterPixelsAt(heading, clientX, clientY, animations) {
  heading.querySelectorAll('.hero__pixel-word').forEach((word) => {
    const matrix = word.getScreenCTM();
    if (!matrix) return;
    const point = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
    const { width, height } = word.viewBox.baseVal;
    if (point.x < 0 || point.x > width || point.y < 0 || point.y > height) return;

    // Read only the word's matrix; shard centers are in the same SVG coordinates.
    word.querySelectorAll('.hero__name-pixel').forEach((pixel) => {
      const dx = Number(pixel.dataset.pixelX) - point.x;
      const dy = Number(pixel.dataset.pixelY) - point.y;
      const distance = Math.hypot(dx, dy);
      if (distance >= brushRadius || !pixel.animate) return;

      const strength = 1.95 - (distance / brushRadius) * 1.4;
      const offset = distance < 0.05 ? '1.5px 0' : (dx / distance * strength).toFixed(3) + 'px ' + (dy / distance * strength).toFixed(3) + 'px';
      animations.get(pixel)?.cancel();
      const animation = pixel.animate([
        { translate: '0 0', offset: 0, easing: 'cubic-bezier(.18,.72,.32,1)' },
        { translate: offset, offset: 0.42, easing: 'cubic-bezier(.26,.72,.38,1)' },
        { translate: '0 0', offset: 1 },
      ], { duration: 520, delay: distance * 10 });
      animations.set(pixel, animation);
      const release = () => { if (animations.get(pixel) === animation) animations.delete(pixel); };
      animation.finished.then(release, release);
    });
  });
}

export default function Hero({ introReady }) {
  const [firstName, ...restOfName] = profile.name.split(' ');
  const [scattering, setScattering] = useState(false);
  const heading = useRef(null);
  const localRipples = useRef(new Map());

  useEffect(() => {
    const animations = localRipples.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stopOnReduce = () => { if (motion.matches) stopPixelRipples(animations); };
    motion.addEventListener('change', stopOnReduce);
    return () => {
      motion.removeEventListener('change', stopOnReduce);
      stopPixelRipples(animations);
    };
  }, []);

  useEffect(() => {
    if (!scattering) return undefined;
    const timer = window.setTimeout(() => setScattering(false), 690);
    return () => window.clearTimeout(timer);
  }, [scattering]);

  function scatterName(event) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (event?.detail > 0 && heading.current) {
      setScattering(false);
      scatterPixelsAt(heading.current, event.clientX, event.clientY, localRipples.current);
      return;
    }
    stopPixelRipples(localRipples.current);
    setScattering(true);
  }

  return (
    <section id="top" className="hero" aria-labelledby="hero-title" data-enter>
      <div className="container wrap hero__layout">
        <div className="hero__copy">
          <div className="hero__name-motion" data-scattering={scattering}
            onPointerEnter={(event) => {
              if (event.pointerType === 'mouse' && window.matchMedia('(hover: hover) and (pointer: fine)').matches) scatterName();
            }}>
            <h1 ref={heading} id="hero-title" aria-label={profile.name}>
              <span><PixelWord word={firstName} /></span>
              {restOfName.length > 0 && <span className="hero__name-accent"><PixelWord word={restOfName.join(' ')} /></span>}
            </h1>
            <button type="button" className="hero__name-trigger" aria-label="Replay name animation" onClick={scatterName} />
          </div>
          <p className="hero__role">{profile.role}</p>
          <p className="hero__summary">
            I build AI tools, APIs, and web apps. I’m especially interested in making complex systems easier to understand and use.
          </p>
          <div className="hero__actions">
            <a className="btn btn--primary" href="#projects">Explore projects <ArrowDown size={17} aria-hidden="true" /></a>
            <a className="btn btn--ghost" href={profile.contact.github.href} target="_blank" rel="noopener noreferrer">
              GitHub <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
        </div>

        <HeroProjects introReady={introReady} />

        <div className="hero__foot">
          <span>B.Tech student · Gurugram University</span>
          <a href="#projects">Selected work <ArrowDown size={15} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  );
}
