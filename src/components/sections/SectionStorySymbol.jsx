import { useLayoutEffect, useRef, useState } from 'react';
import { skillCircuitGlyphs } from './skillCircuitGlyphs.js';
import education from './educationStorySymbol.js';
import { usePixelMotion } from './PixelTitle.jsx';

const circuitMedia = '(min-width: 61rem) and (min-height: 40rem) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
const circuitTouchMedia = '(max-width: 42rem) and (min-height: 36rem) and (pointer: coarse) and (prefers-reduced-motion: no-preference)';
const bezel = Array.from({ length: 20 }, (_, y) => Array.from({ length: 23 }, (_, x) => (
  ((y === 0 || y === 18) && x >= 2 && x <= 20)
  || ((x === 0 || x === 22) && y >= 2 && y <= 16)
  || ((y === 1 || y === 17) && (x === 1 || x === 21))
  || (y === 19 && x >= 8 && x <= 14)
) ? [x, y] : null).filter(Boolean)).flat();
// The resting symbol uses the exact ink positions of the grouped animated masks.
const settledTiles = Object.fromEntries(Object.entries(skillCircuitGlyphs).map(([name, paths]) => [
  name, [...paths.join('').matchAll(/M([\d.]+) ([\d.]+)h/g)].map(([, x, y]) => [+x, +y]),
]));

const firstPair = { from: 'languages', to: null };
const tileDrift = [[0, 0], [1, -1.1], [-1.6, 0.7], [1.7, 1.2], [-2, -1.6], [2.65, -1.2], [-2.8, 1.55]];
const clamp = (n) => Math.min(1, Math.max(0, n));

function pageTop(element) {
  let y = 0;
  for (let node = element; node; node = node.offsetParent) y += node.offsetTop;
  return y;
}

function SkillsCircuit({ title }) {
  const symbol = useRef(null);
  const screen = useRef(null);
  const committed = useRef(firstPair);
  const sample = useRef({ pair: firstPair, progress: 0 });
  const [pair, setPair] = useState(firstPair);
  const { heading: brush, pointerEvents } = usePixelMotion(pair.to ? pair.from + ':' + pair.to : pair.from);

  useLayoutEffect(() => {
    committed.current = pair;
    const displacement = sample.current.pair === pair ? sample.current.progress : (pair.progress ?? 0);
    screen.current?.style.setProperty('--skills-glyph-progress', displacement);
  }, [pair]);
  useLayoutEffect(() => {
    const section = symbol.current?.closest('#skills');
    if (!section || !window.CSS?.supports('opacity: clamp(0, .5, 1)') || !window.IntersectionObserver) return undefined;
    const list = section.querySelector('.skills-circuit');
    const cards = [...(list?.children ?? [])];
    const home = section.closest('.home-story');
    const entranceHeading = section.querySelector('.section__title--symbol');
    const entranceTitle = entranceHeading?.querySelector('.section-title-text');
    const layout = section.querySelector('.section__layout');
    const header = home?.ownerDocument.querySelector('.site-header');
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
    let desktopStage;
    let desktopRadius = 0;
    const desktopShifts = new Map();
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
        touchStage = { height, heights, gap, slot, top, titleHeight, bodyGap };
        centres = cards.map((_, i) => i * beat);
        section.style.setProperty('--skills-touch-title-top', top + 'px');
        // At the landing position, center the real title in the space below the navigation.
        const titleOffset = entranceTitle
          ? entranceTitle.offsetTop + entranceTitle.offsetHeight / 2
          : titleHeight / 2;
        const centerY = (viewport + (header?.offsetHeight ?? 0)) / 2;
        section.style.setProperty('--skills-touch-title-travel', Math.round(centerY - anchorLine - top - titleOffset) + 'px');
        return;
      }
      touchStage = null;
      if (entranceTitle && entranceHeading && layout) {
        const headingBounds = entranceHeading.getBoundingClientRect();
        const layoutInset = layout.getBoundingClientRect().top - section.getBoundingClientRect().top;
        const headingTop = Math.max(anchorLine + layoutInset, parseFloat(getComputedStyle(entranceHeading).top) || 0);
        const centerX = document.documentElement.clientWidth / 2;
        const centerY = (window.innerHeight + (header?.offsetHeight ?? 0)) / 2;
        const titleX = headingBounds.left + entranceTitle.offsetLeft + entranceTitle.offsetWidth / 2;
        const titleY = headingTop + entranceTitle.offsetTop + entranceTitle.offsetHeight / 2;
        const ruleWidth = parseFloat(getComputedStyle(entranceHeading, '::after').width) || 0;
        section.style.setProperty('--skills-entry-x', Math.round(centerX - titleX) + 'px');
        section.style.setProperty('--skills-entry-y', Math.round(centerY - titleY) + 'px');
        section.style.setProperty('--skills-entry-rule-x', Math.round(centerX - headingBounds.left - ruleWidth / 2) + 'px');
      }
      const heights = cards.map((card) => card.offsetHeight);
      desktopStage = {
        middle: (window.innerHeight + (header?.offsetHeight ?? 0)) / 2,
        end: layout ? pageTop(layout) - pageTop(section) + layout.offsetHeight : section.offsetHeight,
        heights,
      };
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
        section.toggleAttribute('data-skill-brush', intro >= .98);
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
      // Show the next card only while its turn is in progress, not during the hold.
      const newVisible = new Map([[cards[from], 1]]);
      if (to >= 0) newVisible.set(cards[to], Math.round(clamp(progress * 2.8) * 1000) / 1000);
      if (to >= 0 && raw > .6) newVisible.set(cards[from], Math.round(clamp((.78 - raw) / .18) * 1000) / 1000);
      if (touchStage) {
        const { height, heights, gap, slot, top, titleHeight, bodyGap } = touchStage;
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
        current.forEach((card, index) => {
          let position = cardTop;
          if (current.length === 2) {
            const neighbor = current[1 - index];
            // Bring the single centered card into the shared stack gradually.
            position += Math.round((index === 0 ? 1 : -1) * (cardHeight(neighbor) + gap)
              * (1 - newVisible.get(neighbor)) / 2);
          }
          nextPositions.set(card, position);
          cardTop += cardHeight(card) + gap;
        });
        if (current.length === 2) {
          const [outgoing, incoming] = current;
          // Compare the painted bounds of the two faces after perspective, not their full flat height.
          const projectedEdges = (card, amount, direction) => {
            const half = cardHeight(card) / 2;
            const angle = amount * direction * 38 * Math.PI / 180;
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            const edge = (y) => half + (y * cos - direction * 8 * amount) / (1 - (y * sin - 22 * amount) / 960);
            return [edge(-half), edge(half)];
          };
          const [outStart, outEnd] = projectedEdges(outgoing, progress, 1);
          const [inStart, inEnd] = projectedEdges(incoming, 1 - progress, -1);
          const first = nextPositions.get(outgoing);
          const second = nextPositions.get(incoming);
          const separation = outEnd - inStart + 10;
          const overlap = Math.max(0, first + separation - second);
          const otherShare = newVisible.get(incoming) / (newVisible.get(outgoing) + newVisible.get(incoming));
          const maxSecond = height - inEnd - 8;
          const firstTop = Math.max(top + titleHeight + 8 - outStart,
            Math.min(maxSecond - separation, first - overlap * otherShare));
          const secondTop = Math.min(maxSecond, Math.max(firstTop + separation, second));
          nextPositions.set(outgoing, Math.round(firstTop));
          nextPositions.set(incoming, Math.round(secondTop));
        }
        nextPositions.forEach((position, card) => {
          if (touchPositions.get(card) !== position) card.style.setProperty('--skill-touch-y', position + 'px');
        });
        touchPositions = nextPositions;
      }
      if (!touchStage && desktopStage) {
        const { middle, end, heights } = desktopStage;
        const activeHeight = Math.max(heights[from], to >= 0 ? heights[to] : 0);
        // Use the viewport midline while the stage has room, then allow it to release with the section.
        const center = Math.min(middle, top + end - activeHeight / 2 - 16);
        newVisible.forEach((_, card) => {
          const index = cards.indexOf(card);
          const delta = Math.round((center - (top + start + centres[index])) * 100) / 100;
          if (desktopShifts.get(card) !== delta) {
            desktopShifts.set(card, delta);
            card.style.setProperty('--skill-reel-center-shift', delta + 'px');
          }
        });
        if (to >= 0) {
          // Both faces travel around the same center; fit their combined height at the crossing.
          const radius = Math.round(((heights[from] + heights[to]) / 2 + 14) / (2 * Math.sin(26 * Math.PI / 180)));
          if (radius !== desktopRadius) {
            desktopRadius = radius;
            section.style.setProperty('--skills-reel-radius', radius + 'px');
          }
        }
      }
      visible.forEach((_, card) => {
        if (!newVisible.has(card)) card.style.removeProperty('--skill-card-presence');
      });
      newVisible.forEach((alpha, card) => {
        if (visible.get(card) !== alpha) card.style.setProperty('--skill-card-presence', alpha);
      });
      visible = newVisible;
      const faces = new Map();
      if (to >= 0) {
        if (!touchStage || newVisible.has(cards[from])) faces.set(cards[from], 'outgoing');
        if (!touchStage || newVisible.has(cards[to])) faces.set(cards[to], 'incoming');
      }
      reelCards.forEach((_, card) => {
        if (!faces.has(card)) delete card.dataset.skillReel;
      });
      faces.forEach((face, card) => {
        if (reelCards.get(card) !== face) card.dataset.skillReel = face;
      });
      reelCards = faces;
      const fromId = cards[from].dataset.skillGroup;
      const toId = to < 0 ? null : cards[to].dataset.skillGroup;
      if (previous.from !== fromId || previous.to !== toId) {
        previous = { from: fromId, to: toId, progress };
        sample.current = { pair: previous, progress };
        setPair(previous);
      } else if (sample.current.progress !== progress || sample.current.pair !== previous) {
        sample.current = { pair: previous, progress };
        if (committed.current === previous) screen.current?.style.setProperty('--skills-glyph-progress', progress);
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
    const startTracking = () => {
      if (active) return;
      active = true;
      measure();
      update();
      window.addEventListener('scroll', request, { passive: true });
      window.addEventListener('resize', resize, { passive: true });
      sectionResize?.observe(section);
      if (home) sectionResize?.observe(home);
      if (touch.matches) cards.forEach((card) => sectionResize?.observe(card));
    };
    const proximity = new IntersectionObserver(([entry]) => {
      if (!media.matches || !entry.isIntersecting) {
        stop();
        return;
      }
      startTracking();
    }, { rootMargin: '160px 0px' });
    // Mobile snap and restored anchors can move the stage before its intersection
    // callback. Initialize immediately when the section start is already in view.
    const initializeAtEntrance = () => {
      if (active || !media.matches) return;
      const top = section.getBoundingClientRect().top;
      if (top >= -160 && top <= window.innerHeight + 160) startTracking();
    };
    const initializeAtAnchor = () => {
      if (document.documentElement.hasAttribute('data-story-anchor')) initializeAtEntrance();
    };
    const sync = () => {
      stop();
      proximity.disconnect();
      reelCards.forEach((_, card) => delete card.dataset.skillReel);
      reelCards.clear();
      desktopShifts.forEach((_, card) => card.style.removeProperty('--skill-reel-center-shift'));
      desktopShifts.clear();
      desktopRadius = 0;
      section.style.removeProperty('--skills-reel-radius');
      if (media.matches) {
        section.dataset.skillTrack = touch.matches ? 'touch' : '';
        proximity.observe(section);
        initializeAtEntrance();
      } else {
        delete section.dataset.skillTrack;
        section.removeAttribute('data-skill-brush');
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
    window.addEventListener('scroll', initializeAtAnchor, { passive: true });
    media.addEventListener('change', sync);
    return () => {
      window.removeEventListener('scroll', initializeAtAnchor);
      media.removeEventListener('change', sync);
      reelCards.forEach((_, card) => delete card.dataset.skillReel);
      proximity.disconnect();
      stop();
      delete section.dataset.skillTrack;
      section.removeAttribute('data-skill-brush');
      desktopShifts.forEach((_, card) => card.style.removeProperty('--skill-reel-center-shift'));
      section.style.removeProperty('--skills-reel-radius');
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
    <span ref={brush} className="section-story-symbol" aria-hidden="true" {...pointerEvents}>
      <svg ref={symbol} data-pixel-word="" viewBox="0 0 23 20" className="skills-circuit__terminal" focusable="false" shapeRendering="crispEdges">
        <defs>
          <clipPath id="skills-glyph-screen"><rect x=".2" y=".2" width="14.6" height="14.6" /></clipPath>
        </defs>
        <rect className="skills-circuit__hit-area" width="23" height="20" fill="transparent" />
        <g className="skills-circuit__bezel">
          {bezel.map(([x, y]) => (
            <rect key={x + ':' + y} className="pixel-heading-tile" x={x + .065} y={y + .065} width=".87" height=".87"
              data-pixel-x={x + .5} data-pixel-y={y + .5} />
          ))}
        </g>
        <g ref={screen} className="skills-circuit__screen" transform="translate(4 2)" clipPath="url(#skills-glyph-screen)">
          {layers.map(([name, layer]) => (
            <g key={name} className="skills-circuit__glyph" data-glyph={name} data-layer={layer}>
              {layer === 'single' ? settledTiles[name]?.map(([x, y]) => (
                <rect key={x + ':' + y} className="pixel-heading-tile" x={x} y={y} width=".84" height=".84"
                  data-pixel-x={x + 4.42} data-pixel-y={y + 2.42} />
              )) : skillCircuitGlyphs[name]?.map((path, rank) => path && (
                <path key={rank} className="skills-circuit__tiles" d={path} style={{
                  '--skill-tile-rank': rank,
                  '--tile-drift-x': tileDrift[rank][0] + 'px',
                  '--tile-drift-y': tileDrift[rank][1] + 'px',
                }} />
              ))}
            </g>
          ))}
          {pair.to && (
            <g className="skills-circuit__flecks">
              <path d="M3 5h.7v.7h-.7ZM6 3h.7v.7h-.7ZM9 7h.7v.7h-.7ZM4 10h.7v.7h-.7ZM11 11h.7v.7h-.7Z" />
              <path d="M4 4h.7v.7h-.7ZM10 4h.7v.7h-.7ZM7 8h.7v.7h-.7ZM8 11h.7v.7h-.7ZM11 8h.7v.7h-.7Z" />
            </g>
          )}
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
