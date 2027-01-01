import '../styles/theme-daylight.css';
import { haloSun } from '../components/city/buildings.js';
import { irisShape, reach } from '../utils/pixelIris.js';

const frames = 18;
const duration = 760;
let current;

function makeSun() {
  const sun = document.createElement('div');
  sun.className = 'daylight-sun';
  sun.setAttribute('aria-hidden', 'true');
  sun.innerHTML = `<svg viewBox="0 0 49 32" shape-rendering="crispEdges"><path class="sky__ring" d="${haloSun.back}"/><path class="sky__disc" d="${haloSun.disc}"/><path class="sky__ring" d="${haloSun.front}"/></svg>`;
  return sun;
}

// Daylight is a pixel circle around the sun. It closes as the sun sets and opens
// as it rises. The browser animates two snapshots, so the page itself is restyled once.
export function playDaylight(toDark, onTurn) {
  current?.skipTransition();
  const root = document.documentElement;
  if (!document.startViewTransition || document.visibilityState !== 'visible'
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    onTurn();
    return;
  }

  const width = window.innerWidth;
  const height = window.innerHeight;
  const cell = Math.max(14, Math.round(Math.max(width, height) / 64));
  // At the top of the page the scene already has a sun, so daylight gathers there.
  const scene = document.querySelector('.hero .sky__sun')?.getBoundingClientRect();
  const fixed = scene && scene.top + scene.height * .5 > 0 && scene.top < height
    ? { x: scene.left + scene.width / 2, y: scene.top + scene.height / 2 } : null;
  const sun = fixed ? null : makeSun();
  if (sun) document.body.append(sun);
  root.dataset.daylight = toDark ? 'setting' : 'rising';

  const moves = [];
  const transition = document.startViewTransition(onTurn);
  current = transition;
  transition.ready.then(() => {
    const light = [];
    const path = [];
    for (let frame = 0; frame <= frames; frame += 1) {
      const time = frame / frames;
      const day = toDark ? 1 - time : time;
      const x = fixed?.x ?? width / 2;
      const y = fixed?.y ?? height * (1.08 - .62 * Math.sin(day * Math.PI / 2));
      const radius = reach(width, height, x, y) * 1.06 * day ** 1.7;
      const easing = 'steps(1, end)';
      light.push({ clipPath: irisShape(x, y, radius, cell), easing });
      path.push({ translate: `0 ${Math.round(y)}px`, opacity: day > .82 ? 0 : 1, easing });
    }
    const timing = { duration, fill: 'both' };
    moves.push(root.animate(light, { ...timing, pseudoElement: `::view-transition-${toDark ? 'old' : 'new'}(root)` }));
    if (sun) moves.push(root.animate(path, { ...timing, pseudoElement: '::view-transition-group(daylight-sun)' }));
  }).catch(() => {});
  transition.finished.catch(() => {}).finally(() => {
    // A filled animation would still hold its last shape over the next transition.
    moves.forEach((move) => move.cancel());
    sun?.remove();
    if (current !== transition) return;
    current = undefined;
    delete root.dataset.daylight;
  });
}
