import { useLayoutEffect, useRef, useState } from 'react';
import { skillCircuitGlyphs } from './skillCircuitGlyphs.js';
import education from './educationStorySymbol.js';
import { usePixelMotion } from './PixelTitle.jsx';

const circuitMedia = '(min-width: 61rem) and (min-height: 40rem) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
const circuitTouchMedia = '(max-width: 42rem) and (min-height: 36rem) and (pointer: coarse) and (prefers-reduced-motion: no-preference)';
const bezel = Array.from({ length: 19 }, (_, y) => Array.from({ length: 23 }, (_, x) => (
  ((y === 0 || y === 18) && x >= 2 && x <= 20)
  || ((x === 0 || x === 22) && y >= 2 && y <= 16)
  || ((y === 1 || y === 17) && (x === 1 || x === 21))
) ? 'M' + (x + .065) + ' ' + (y + .065) + 'h.87v.87h-.87z' : '').join('')).join('')
  + Array.from({ length: 7 }, (_, i) => 'M' + (i + 8.065) + ' 19.065h.87v.87h-.87z').join('');

const firstPair = { from: 'languages', to: null };
const clamp = (n) => Math.min(1, Math.max(0, n));

function pageTop(element) {
  let y = 0;
  for (let node = element; node; node = node.offsetParent) y += node.offsetTop;
  return y;
}

function SkillsCircuit({ title }) {
  const symbol = useRef(null);
  const [pair, setPair] = useState(firstPair);
  useLayoutEffect(() => {
    const section = symbol.current?.closest('#skills');
    if (!section || !window.CSS?.supports('opacity: clamp(0, .5, 1)') || !window.IntersectionObserver) return undefined;
    const list = section.querySelector('.skills-circuit');
    const cards = [...(list?.children ?? [])];
    const home = section.closest('.home-story');
    if (!cards.length) return undefined;
    const media = window.matchMedia(circuitMedia + ', ' + circuitTouchMedia);
    const touch = window.matchMedia(circuitTouchMedia);
    let centres = [];
    let start = 0;
    let line = 0;
    let anchorLine = 0;
    let introDistance = 0;
    let introCatchup = 1;
    let introPrevious = -1;
    let firstHold = 0;
    let firstShift = 0;
    let touchStage = null;
    let touchPositions = new Map();
    let visible = new Map();
    let active = false;
    let frame = 0;
    let highlighted = [];
    let reelCards = new Map();
    let previous = firstPair;
    let previousProgress = -1;

    const measure = () => {
      line = Math.round(window.innerHeight * (touch.matches ? .54 : .44));
      const rootStyle = getComputedStyle(document.documentElement);
      anchorLine = parseFloat(rootStyle.scrollPaddingTop) || 88;
      introDistance = Math.round(Math.max(128, Math.min(204, window.innerHeight * .20)));
      firstHold = window.innerHeight * .24;
      if (touch.matches) {
        const height = list.clientHeight;
        // The CSS stage is 100svh minus the header; scroll-padding adds one rem to that header.
        const viewport = height + anchorLine - parseFloat(rootStyle.fontSize);
        const heights = cards.map((card) => card.offsetHeight);
        const gap = 14;
        const titleHeight = 96;
        const bodyGap = 18;
        const slot = Math.min(height - titleHeight - bodyGap - 16, Math.max(...heights.map((h, i) => h + (heights[i + 1] ? gap + heights[i + 1] : 0))));
        const top = Math.round((height - titleHeight - bodyGap - slot) / 2);
        const beat = viewport * .72;
        firstHold = viewport * .24;
        introDistance = viewport * .28;
        touchStage = { heights, gap, slot, top, titleHeight, bodyGap };
        centres = cards.map((_, i) => i * beat);
        section.style.setProperty('--skills-touch-title-top', top + 'px');
        section.style.setProperty('--skills-touch-title-travel', Math.max(0, Math.round((height - titleHeight) / 2) - top) + 'px');
        return;
      }
      touchStage = null;
      const firstTop = pageTop(cards[0]);
      start = firstTop - pageTop(section);
      const last = cards.at(-1);
      const prior = cards.at(-2);
      const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
      const tailHeight = last.offsetHeight;
      // The last card can be pinned, so get its natural centre from its preceding
      // sibling and the grid gap instead of reading the already-pinned offset.
      centres = cards.map((card) => card === last && prior
        ? pageTop(prior) - firstTop + prior.offsetHeight + gap + tailHeight / 2
        : pageTop(card) - firstTop + card.offsetHeight / 2);
      introCatchup = Math.max(1, centres[Math.min(3, centres.length - 1)] - centres[0]);
      section.style.setProperty('--skills-last-top', Math.round(Math.max(anchorLine + (touch.matches ? 116 : 24), line - tailHeight / 2)) + 'px');
    };
    function update() {
      frame = 0;
      if (!active) return;
      const top = section.getBoundingClientRect().top;
      const entered = anchorLine - 10 - top;
      const intro = Math.round(clamp(entered / introDistance) * 1000) / 1000;
      if (intro !== introPrevious) {
        introPrevious = intro;
        section.style.setProperty('--skills-intro', intro);
      }
      const travelled = entered - introDistance;
      // Keep Languages still after the intro, then ease the offset back into native flow.
      const recovery = Math.max(firstHold * 2.2, centres[Math.min(2, centres.length - 1)] - centres[0]);
      const shift = touchStage ? 0 : Math.round(Math.max(0, Math.min(firstHold, travelled))
        * (1 - clamp((travelled - firstHold) / recovery)) * 100) / 100;
      if (shift !== firstShift) {
        firstShift = shift;
        section.style.setProperty('--skills-first-shift', shift + 'px');
      }
      const earlyLead = Math.max(0, line - (anchorLine - 10 - introDistance) - start - centres[0]);
      const y = touchStage ? travelled - firstHold : line - top - start - shift
        - earlyLead * (1 - clamp((travelled - shift) / introCatchup));
      let next = centres.findIndex((centre) => centre > y);
      if (next < 0) next = cards.length;
      let from = Math.max(0, next - 1);
      let to = next < cards.length && next > 0 ? next : -1;
      let progress = 0;
      const raw = to < 0 ? 0 : (y - centres[from]) / (centres[to] - centres[from]);
      if (to >= 0) {
        progress = Math.round(clamp((raw - .22) / .56) * 1000) / 1000;
        if (progress === 1) {
          from = to;
          to = -1;
          progress = 0;
        } else if (!progress) to = -1;
      }
      // Keep the live card plus one neighbour; clear the departed card before
      // introducing another, without removing any skill from the document.
      const newVisible = new Map([[cards[from], 1]]);
      const visibleNext = to >= 0 ? to : from + 1;
      if (visibleNext < cards.length) {
        const alpha = to >= 0 ? 1 : (raw >= .78 ? clamp((raw - .78) / .14) : 1);
        if (alpha > 0) newVisible.set(cards[visibleNext], Math.round(alpha * 1000) / 1000);
      }
      if (to >= 0 && raw > .6) newVisible.set(cards[from], Math.round(clamp((.78 - raw) / .18) * 1000) / 1000);
      if (touchStage) {
        const { heights, gap, slot, top, titleHeight, bodyGap } = touchStage;
        const candidate = [...newVisible.keys()];
        const cardHeight = (card) => heights[cards.indexOf(card)];
        const twoHeight = candidate.length === 2 ? cardHeight(candidate[0]) + gap + cardHeight(candidate[1]) : 0;
        if (twoHeight > slot) {
          const primary = cards[to >= 0 && progress >= .5 ? to : from];
          newVisible.clear();
          newVisible.set(primary, to >= 0 ? .7 + .6 * Math.abs(progress - .5) : 1);
        }
        const current = [...newVisible.keys()];
        const stackHeight = current.reduce((sum, card) => sum + cardHeight(card), Math.max(0, current.length - 1) * gap);
        let cardTop = top + titleHeight + bodyGap + Math.round((slot - stackHeight) / 2);
        const nextPositions = new Map();
        current.forEach((card) => {
          nextPositions.set(card, cardTop);
          if (touchPositions.get(card) !== cardTop) card.style.setProperty('--skill-touch-y', cardTop + 'px');
          cardTop += cardHeight(card) + gap;
        });
        touchPositions = nextPositions;
      }
      visible.forEach((_, card) => {
        if (!newVisible.has(card)) card.style.removeProperty('--skill-card-presence');
      });
      newVisible.forEach((alpha, card) => {
        if (visible.get(card) !== alpha) card.style.setProperty('--skill-card-presence', alpha);
      });
      visible = newVisible;
      if (!touchStage) {
        const faces = new Map();
        if (to >= 0) faces.set(cards[from], 'outgoing');
        if (visibleNext < cards.length) faces.set(cards[visibleNext], to >= 0 ? 'incoming' : 'queued');
        reelCards.forEach((_, card) => {
          if (!faces.has(card)) delete card.dataset.skillReel;
        });
        faces.forEach((face, card) => {
          if (reelCards.get(card) !== face) card.dataset.skillReel = face;
        });
        reelCards = faces;
      }
      const fromId = cards[from].dataset.skillGroup;
      const toId = to < 0 ? null : cards[to].dataset.skillGroup;
      if (previous.from !== fromId || previous.to !== toId) {
        previous = { from: fromId, to: toId };
        setPair(previous);
      }
      if (progress !== previousProgress || highlighted[0] !== cards[from] || highlighted[1] !== cards[to]) {
        previousProgress = progress;
        section.style.setProperty('--skills-circuit-progress', progress);
        const nextHighlighted = to < 0 ? [cards[from]] : [cards[from], cards[to]];
        highlighted.forEach((card) => {
          if (!nextHighlighted.includes(card)) card.style.removeProperty('--skill-corner-progress');
        });
        cards[from].style.setProperty('--skill-corner-progress', 1 - progress);
        if (to >= 0) cards[to].style.setProperty('--skill-corner-progress', progress);
        highlighted = nextHighlighted;
      }
    }
    const request = () => {
      if (active && !frame) frame = window.requestAnimationFrame(update);
    };
    const resize = () => {
      if (!active) return;
      measure();
      request();
    };
    const sectionResize = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
    const stop = () => {
      active = false;
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', resize);
      sectionResize?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
    };
    const proximity = new IntersectionObserver(([entry]) => {
      if (!media.matches || !entry.isIntersecting) {
        stop();
        return;
      }
      if (active) return;
      active = true;
      measure();
      update();
      window.addEventListener('scroll', request, { passive: true });
      window.addEventListener('resize', resize, { passive: true });
      sectionResize?.observe(section);
      if (home) sectionResize?.observe(home);
      if (touch.matches) cards.forEach((card) => sectionResize?.observe(card));
    }, { rootMargin: '160px 0px' });
    const sync = () => {
      stop();
      proximity.disconnect();
      reelCards.forEach((_, card) => delete card.dataset.skillReel);
      reelCards.clear();
      if (media.matches) {
        section.dataset.skillTrack = touch.matches ? 'touch' : '';
        proximity.observe(section);
      } else {
        delete section.dataset.skillTrack;
        section.style.removeProperty('--skills-circuit-progress');
        highlighted.forEach((card) => card.style.removeProperty('--skill-corner-progress'));
        highlighted = [];
        previousProgress = -1;
        introPrevious = -1;
        firstShift = 0;
        section.style.removeProperty('--skills-first-shift');
        section.style.removeProperty('--skills-intro');
        section.style.removeProperty('--skills-last-top');
        visible.forEach((_, card) => card.style.removeProperty('--skill-card-presence'));
        visible.clear();
      }
    };
    sync();
    media.addEventListener('change', sync);
    return () => {
      media.removeEventListener('change', sync);
      reelCards.forEach((_, card) => delete card.dataset.skillReel);
      proximity.disconnect();
      stop();
      delete section.dataset.skillTrack;
      section.style.removeProperty('--skills-circuit-progress');
      highlighted.forEach((card) => card.style.removeProperty('--skill-corner-progress'));
      section.style.removeProperty('--skills-intro');
      section.style.removeProperty('--skills-last-top');
      section.style.removeProperty('--skills-first-shift');
      visible.forEach((_, card) => card.style.removeProperty('--skill-card-presence'));
    };
  }, []);

  const layers = pair.to ? [[pair.from, 'outgoing'], [pair.to, 'incoming']] : [[pair.from, 'single']];
  return (
    <span ref={symbol} className="section-story-symbol" aria-hidden="true">
      <svg viewBox="0 0 23 20" className="skills-circuit__terminal" focusable="false" shapeRendering="crispEdges">
        <path className="skills-circuit__bezel" d={bezel} />
        <g className="skills-circuit__screen" transform="translate(4 2)">
          {layers.map(([name, layer]) => (
            <g key={name} className="skills-circuit__glyph" data-glyph={name} data-layer={layer}>
              {skillCircuitGlyphs[name]?.map((path, rank) => path && (
                <path key={rank} className="skills-circuit__tiles" d={path} style={{ '--skill-tile-rank': rank }} />
              ))}
            </g>
          ))}
        </g>
      </svg>
      <span>{title}</span>
    </span>
  );
}


const bitmaps = { education };

const symbols = Object.fromEntries(Object.entries(bitmaps).map(([name, rows]) => [
  name, {
    height: rows.length,
    tiles: rows.flatMap((row, y) => [...row].flatMap((pixel, x) => pixel === '1' ? [{ x, y }] : [])),
  },
]));

function StaticStorySymbol({ name, title }) {
  const { heading, pointerEvents } = usePixelMotion(name);
  const symbol = symbols[name];
  if (!symbol) return null;
  const split = Math.ceil(symbol.height / 2);
  return (
    <span ref={heading} className="section-story-symbol" aria-hidden="true" {...pointerEvents}>
      <svg viewBox={['0 0 15', symbol.height].join(' ')} data-pixel-word="" focusable="false" shapeRendering="crispEdges">
        <g className="section-story-symbol__art">
          {['top', 'bottom'].map((half) => (
            <g key={half} className={'section-story-symbol__half section-story-symbol__half--' + half}>
              {symbol.tiles.filter(({ y }) => half === 'top' ? y < split : y >= split).map(({ x, y }) => (
                <rect key={x + '-' + y} className="pixel-heading-tile" x={x + 0.1} y={y + 0.1} width="0.8" height="0.8"
                  data-pixel-x={x + 0.5} data-pixel-y={y + 0.5} />
              ))}
            </g>
          ))}
        </g>
        <path className="section-story-symbol__flecks" d="M1 2h.65v.65h-.65ZM4 0h.7v.7h-.7ZM10 1h.65v.65h-.65ZM13 8h.7v.7h-.7ZM6 9h.7v.7h-.7Z" />
        <rect className="section-story-symbol__brush" width="15" height={symbol.height} fill="transparent" />
      </svg>
      <span>{title}</span>
    </span>
  );
}

export default function SectionStorySymbol({ name, title }) {
  return name === 'skills' ? <SkillsCircuit title={title} /> : <StaticStorySymbol name={name} title={title} />;
}
