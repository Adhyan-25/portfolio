import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { pixelFont } from './pixelFont.js';
import { interests } from '../../data/interests.js';

export const interestMorphMedia = '(min-width: 61rem) and (min-height: 40rem) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
const shapes = {
  running: [
    '00110000000000', '01111000000110', '01111000001111', '01110000001111', '00111000001110',
    '00011000000111', '00000000000011', '00110000000000', '00111000000110', '00011000000111', '00000000000011',
  ],
  'working-out': [
    '000000000000000', '011000000000110', '011100000001110', '111100000001111', '111111111111111',
    '111100000001111', '011100000001110', '011000000000110', '000000000000000',
  ],
  philosophy: [
    '110000000000011', '111100000001111', '101111010111101', '100001111100001', '100000010000001',
    '101110010011101', '100000010000001', '101110010011101', '111100010001111', '001111111111100',
  ],
  'classic-literature': [
    '011100000011100', '010111100010110', '011100101011010', '010100101010110', '010100101010100',
    '010101101010100', '010100100110100', '010100100111100', '011111111111110', '111111111111111',
  ],
  music: [
    '000001111100000', '000111000111000', '001100000001100', '011000000000110', '010000000000010',
    '110000000000011', '111100000001111', '111100000001111', '111100000001111', '011000000000110',
  ],
};

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const smooth = (value) => value * value * (3 - 2 * value);
const pixels = [];
let wordWidth = 0;
for (const letter of 'ABOUT') {
  const rows = pixelFont[letter].split('/');
  rows.forEach((row, y) => [...row].forEach((value, x) => {
    if (value === '1') pixels.push([wordWidth + x, y]);
  }));
  wordWidth += rows[0].length + 1;
}
wordWidth -= 1;

function arrangeIcon(rows) {
  const shapeWidth = Math.max(...rows.map((row) => row.length));
  const points = rows.flatMap((row, y) => [...row].flatMap((value, x) => value === '1'
    ? [[x + (wordWidth - shapeWidth) / 2, y + 0.1]] : []));
  const remaining = new Set(pixels.keys());
  const result = [];
  points.forEach(([x, y]) => {
    let best;
    let shortest = Infinity;
    remaining.forEach((index) => {
      const [sx, sy] = pixels[index];
      const distance = (sx - x) ** 2 + (sy - y) ** 2;
      if (distance < shortest) {
        shortest = distance;
        best = index;
      }
    });
    if (best === undefined) return;
    result[best] = [x, y, 1];
    remaining.delete(best);
  });
  return pixels.map(([x, y], index) => result[index] ?? [wordWidth / 2, y + (x % 3), 0]);
}

const destinations = Object.fromEntries(Object.entries(shapes).map(([id, rows]) => [id, arrangeIcon(rows)]));
const sequence = interests.map(({ id }) => id).filter((id) => destinations[id]);
const introReadingHold = 0.22;
const morphDistance = 1.15;
const settleDistance = 0.45;
const beatDistance = morphDistance + settleDistance;
const finalReadingHold = 1.7;
const trackDistance = introReadingHold + (sequence.length - 1) * beatDistance + morphDistance + finalReadingHold;

const PixelGrid = memo(function PixelGrid() {
  return (
    <svg viewBox={'0 0 ' + wordWidth + ' 11'} width={wordWidth} height="11" focusable="false">
      {pixels.map(([x, y]) => (
        <rect key={x + '-' + y} x={x + 0.1} y={y + 0.1} width="0.8" height="0.8" />
      ))}
    </svg>
  );
});
export default function InterestPixelMorph({ trigger, interest, auto, onScrollInterest }) {
  const [host, setHost] = useState(null);
  const figure = useRef(null);
  const selection = useRef({ id: interest?.id, auto });
  const repaint = useRef(null);

  useLayoutEffect(() => {
    const modeChanged = selection.current.auto !== auto;
    selection.current = { id: interest?.id, auto };
    if (!auto || modeChanged) repaint.current?.();
  }, [interest?.id, auto]);

  useEffect(() => {
    const preference = window.matchMedia(interestMorphMedia);
    const sync = () => {
      setHost(preference.matches ? trigger.current?.closest('#about')?.querySelector('#about-title') : null);
      if (!preference.matches) onScrollInterest(null);
    };
    sync();
    preference.addEventListener('change', sync);
    return () => preference.removeEventListener('change', sync);
  }, [trigger, onScrollInterest]);

  useLayoutEffect(() => {
    const section = host?.closest('#about');
    if (!section) return undefined;
    section.style.setProperty('--about-interest-runway', (trackDistance * 100).toFixed(2) + 'svh');
    return () => {
      section.style.removeProperty('--about-interest-runway');
      section.style.removeProperty('--about-intro-alpha');
      section.style.removeProperty('--about-interests-alpha');
      section.style.removeProperty('--about-interest-hit');
    };
  }, [host]);

  useLayoutEffect(() => {
    const stage = figure.current;
    const anchor = trigger.current;
    const section = host?.closest('#about');
    const header = document.querySelector('.site-header');
    if (!host || !stage || !anchor || !section) return undefined;
    const tiles = [...stage.querySelectorAll('rect')];
    const transforms = new Array(tiles.length).fill('');
    const opacities = new Array(tiles.length).fill(1);
    let frame = 0;
    let previous = '';
    let previousIntro;
    let previousId;
    let headerInset = header?.offsetHeight ?? 72;

    const paint = () => {
      frame = 0;
      const height = window.innerHeight;
      const travel = clamp((headerInset - section.getBoundingClientRect().top) / height, 0, trackDistance);
      const elapsed = Math.max(0, travel - introReadingHold);
      const beat = Math.min(sequence.length - 1, Math.floor(elapsed / beatDistance));
      const local = clamp((elapsed - beat * beatDistance) / morphDistance);
      const progress = beat === 0 ? smooth(local) : 1;
      const { id, auto: autoSelection } = selection.current;
      const automatic = autoSelection && !anchor.contains(document.activeElement);
      const target = destinations[id] ?? destinations[sequence[0]];
      const chapter = automatic && beat > 0 ? beat - 1 + local : 0;
      const left = Math.floor(chapter);
      const right = Math.min(sequence.length - 1, left + 1);
      const blend = smooth(chapter - left);
      const from = automatic ? destinations[sequence[left]] : target;
      const to = automatic ? destinations[sequence[right]] : target;
      const activeId = automatic ? sequence[Math.round(chapter)] : id ?? sequence[0];
      const position = progress.toFixed(4) + ':' + chapter.toFixed(4) + ':' + (automatic ? 'auto' : id ?? '-');
      if (position === previous) return;
      previous = position;
      if (automatic && activeId !== previousId) onScrollInterest(activeId);
      if (automatic) previousId = activeId;
      if (stage.dataset.interest !== activeId) stage.dataset.interest = activeId;
      const intro = progress.toFixed(4) + (id ? ':label' : ':closed');
      if (intro !== previousIntro) {
        previousIntro = intro;
        const reading = smooth(clamp((progress - 0.48) / 0.43));
        section.style.setProperty('--about-intro-alpha', (1 - smooth(clamp((progress - 0.08) / 0.34))).toFixed(4));
        section.style.setProperty('--about-interests-alpha', reading.toFixed(4));
        section.style.setProperty('--about-interest-hit', reading > 0.6 ? 'auto' : 'none');
        stage.dataset.morphing = String(progress > 0);
        stage.style.setProperty('--interest-morph', progress.toFixed(4));
        stage.style.setProperty('--interest-caption', (id ? smooth(clamp((progress - 0.63) / 0.37)) : 0).toFixed(4));
      }
      const arc = 1.35 * (Math.sin(Math.PI * progress) + Math.sin(Math.PI * blend));
      tiles.forEach((tile, index) => {
        const [aX, aY, aOpacity] = from[index];
        const [bX, bY, bOpacity] = to[index];
        const opacity = Math.round((1 - (1 - (aOpacity + (bOpacity - aOpacity) * blend)) * progress) * 1000) / 1000;
        if (opacity !== opacities[index]) {
          tile.setAttribute('opacity', opacity);
          opacities[index] = opacity;
        }
        // A hidden tile only needs its destination once it is visible again.
        if (!opacity) return;
        const [x, y] = pixels[index];
        const dx = (aX + (bX - aX) * blend - x) * progress;
        const dy = (aY + (bY - aY) * blend - y) * progress + arc * ((index % 5) - 2) / 2;
        const transform = progress ? 'translate(' + dx.toFixed(2) + ' ' + dy.toFixed(2) + ')' : '';
        if (transform === transforms[index]) return;
        if (transform) tile.setAttribute('transform', transform);
        else tile.removeAttribute('transform');
        transforms[index] = transform;
      });
    };

    const queue = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    const resize = () => {
      headerInset = header?.offsetHeight ?? 72;
      queue();
    };
    repaint.current = queue;
    paint();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(frame);
      repaint.current = null;
    };
  }, [host, trigger, onScrollInterest]);

  if (!host) return null;
  return createPortal(
    <span ref={figure} className="about-interest-morph" aria-hidden="true">
      <PixelGrid />
      <span className="about-interest-morph__caption">{interest?.name}</span>
    </span>,
    host,
  );
}
