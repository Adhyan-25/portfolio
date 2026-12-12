import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { config } from '../../config.js';

const { showMs, exitMs, skipMs } = config.boot;

const palette = {
  K: 'var(--boot-pixel-ink)', G: 'var(--boot-pixel-gold)', L: 'var(--boot-pixel-bright)', C: 'var(--bg)',
  S: 'var(--boot-pixel-mid)', W: 'var(--boot-pixel-screen)', D: 'var(--boot-pixel-deep)', B: 'var(--boot-pixel-ink)', T: 'var(--boot-pixel-gold)',
};

function randomAt(index, salt) {
  const value = Math.sin((index + 1) * 12.9898 + salt * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

function createPixelArt() {
  const width = 31;
  const height = 20;
  const grid = Array.from({ length: height }, () => Array(width).fill('.'));
  const pixel = (x, y, color) => {
    if (x >= 0 && x < width && y >= 0 && y < height) grid[y][x] = color;
  };
  const rect = (x, y, w, h, color) => {
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) pixel(x + dx, y + dy, color);
  };

  // A small pixel computer and coffee cup, drawn from the reference's 31 × 20 sprite.
  rect(2, 0, 20, 14, 'K'); rect(3, 1, 18, 12, 'G'); rect(4, 2, 16, 9, 'W');
  pixel(6, 3, 'D'); pixel(7, 4, 'D'); pixel(8, 5, 'D'); pixel(7, 6, 'D'); pixel(6, 7, 'D');
  rect(11, 3, 6, 1, 'L'); rect(11, 5, 4, 1, 'S'); rect(16, 5, 2, 1, 'L');
  rect(11, 7, 3, 1, 'S'); rect(15, 7, 3, 1, 'L'); rect(6, 9, 2, 1, 'B'); pixel(18, 12, 'W');
  rect(10, 14, 4, 2, 'K'); rect(7, 16, 10, 2, 'K'); rect(8, 16, 8, 1, 'G');
  rect(3, 18, 17, 2, 'K');
  for (let x = 4; x < 19; x += 2) pixel(x, 18, 'S');
  rect(24, 12, 5, 6, 'K'); rect(25, 13, 3, 1, 'G'); rect(25, 14, 1, 3, 'S');
  pixel(29, 13, 'K'); pixel(30, 14, 'K'); pixel(30, 15, 'K'); pixel(29, 16, 'K'); rect(23, 18, 7, 1, 'K');
  pixel(25, 10, 'T'); pixel(26, 9, 'T'); pixel(27, 10, 'T');

  const art = [];
  let index = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const color = grid[y][x];
      if (color === '.') continue;
      const angle = randomAt(index, 1) * Math.PI * 2;
      const distance = 520 + randomAt(index, 2) * 420;
      const delay = (0.2 + randomAt(index, 3) * 1.9).toFixed(2);
      const steam = color === 'T';
      const blink = color === 'B';
      art.push({
        key: index,
        x: x + 0.5,
        y: y + 0.5,
        color: palette[color],
        left: `${(x / width) * 100}%`,
        top: `${(y / height) * 100}%`,
        delay: steam || blink ? `${delay}s, 2.6s` : `${delay}s`,
        className: `boot__pixel${steam ? ' boot__pixel--steam' : ''}${blink ? ' boot__pixel--blink' : ''}`,
        dx: `${Math.round(Math.cos(angle) * distance)}px`,
        dy: `${Math.round(Math.sin(angle) * distance)}px`,
      });
      index++;
    }
  }
  return art;
}

const pixelArt = createPixelArt();
const blockCount = 24;
const barBlocks = Array.from({ length: blockCount }, (_, index) => index);

function barLensShape({ left, top, right, bottom }, bend) {
  const slope = (x) => (bend(x + 0.1) - bend(x - 0.1)) / 0.2;
  const edge = (start, from, to) => {
    const segments = Math.ceil(Math.abs(to - from) / 5);
    const step = (to - from) / segments;
    let path = '';
    for (let i = 0; i < segments; i++) {
      const x = from + i * step;
      const end = x + step;
      const y = start + bend(x);
      const next = start + bend(end);
      path += ' C' + (x + step / 3).toFixed(2) + ',' + (y + slope(x) * step / 3).toFixed(2)
        + ' ' + (end - step / 3).toFixed(2) + ',' + (next - slope(end) * step / 3).toFixed(2)
        + ' ' + end.toFixed(2) + ',' + next.toFixed(2);
    }
    return path;
  };
  return 'M' + left + ',' + (top + bend(left)) + edge(top, left, right)
    + ' L' + right + ',' + (bottom + bend(right)) + edge(bottom, right, left) + ' Z';
}

const lensFrame = { left: 0, top: 1, right: 100, bottom: 31 };

function lensMarkerGeometry(svg, element) {
  const box = svg.getBoundingClientRect();
  if (!box.width || !box.height) return null;
  const x = (value) => (value - box.left) * 100 / box.width;
  const y = (value) => (value - box.top) * 32 / box.height;
  return {
    height: box.height,
    markers: [...element.querySelectorAll('.boot__block')].map((marker) => {
      const rect = marker.getBoundingClientRect();
      return { left: x(rect.left), top: y(rect.top), right: x(rect.right), bottom: y(rect.bottom) };
    }),
    paths: svg.querySelectorAll('.boot__bar-lens-marker'),
  };
}


function BootProgress({ exit, onComplete }) {
  const [steps, setSteps] = useState(0);
  const bar = useRef(null);
  const lensPath = useRef(null);
  const lens = useRef({ frame: 0, x: 50, target: 50, strength: 0, desired: 0, geometry: null });

  const clearLens = useCallback(() => {
    const state = lens.current;
    cancelAnimationFrame(state.frame);
    state.frame = 0;
    state.strength = 0;
    state.desired = 0;
    state.geometry = null;
    bar.current?.removeAttribute('data-lens-active');
  }, []);

  useEffect(() => {
    if (exit) clearLens();
    return clearLens;
  }, [clearLens, exit]);

  function queueLens() {
    const state = lens.current;
    if (state.frame) return;
    const draw = () => {
      state.frame = 0;
      const element = bar.current;
      const path = lensPath.current;
      if (!element || !path || !state.geometry) return;
      state.x += (state.target - state.x) * 0.28;
      state.strength += (state.desired - state.strength) * 0.22;
      if (!state.desired && Math.abs(state.strength) < 0.08) {
        clearLens();
        return;
      }
      const { height, markers, paths } = state.geometry;
      const bend = (x) => {
        const d = (x - state.x) / 13;
        return Math.sin(Math.PI * x / 100) * Math.exp(-d * d) * state.strength * 32 / height;
      };
      path.setAttribute('d', barLensShape(lensFrame, bend));
      markers.forEach((marker, index) => paths[index].setAttribute('d', barLensShape(marker, bend)));
      element.dataset.lensActive = '';
      if (Math.abs(state.target - state.x) > 0.06 || Math.abs(state.desired - state.strength) > 0.06) {
        state.frame = requestAnimationFrame(draw);
      }
    };
    state.frame = requestAnimationFrame(draw);
  }

  function moveLens(event) {
    if (event.pointerType !== 'mouse' || exit) return;
    const box = event.currentTarget.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const state = lens.current;
    state.target = Math.min(100, Math.max(0, (event.clientX - box.left) * 100 / box.width));
    if (!state.desired && !state.strength) state.x = state.target;
    state.geometry ??= lensMarkerGeometry(lensPath.current.ownerSVGElement, event.currentTarget);
    if (!state.geometry) return;
    state.desired = -12;
    queueLens();
  }

  function leaveLens() {
    lens.current.desired = 0;
    if (lens.current.strength) queueLens();
  }

  useLayoutEffect(() => {
    if (exit) return undefined;
    const start = performance.now();
    let previous = 0;
    let frame = requestAnimationFrame(function tick(now) {
      const elapsed = Math.max(0, now - start);
      if (elapsed >= showMs) {
        onComplete();
        return;
      }
      const next = Math.floor(elapsed / showMs * blockCount);
      if (next !== previous) {
        previous = next;
        setSteps(next);
      }
      frame = requestAnimationFrame(tick);
    });

    return () => cancelAnimationFrame(frame);
  }, [exit, onComplete]);

  // The last block and 100% appear only in the same render that starts the flight.
  const filled = exit?.complete ? blockCount : steps;
  return (
    <div className="boot__readout" aria-hidden="true">
      <div className="boot__bar" ref={bar} onPointerMove={moveLens} onPointerLeave={leaveLens}>
        <svg className="boot__bar-lens" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          <path className="boot__bar-lens-frame" ref={lensPath} d="M0 1H100V31H0Z" vectorEffect="non-scaling-stroke" />
          {barBlocks.map((block) => (
            <path className="boot__bar-lens-marker" data-filled={block < filled || undefined} key={block} />
          ))}
        </svg>
        {barBlocks.map((block) => <span className="boot__block" data-filled={block < filled || undefined} key={block} />)}
      </div>
      <div className="boot__statusline">
        <span className="boot__type">BOOTING PORTFOLIO...</span>
        <span className="boot__count">{Math.floor(filled * 100 / blockCount)}%</span>
      </div>
    </div>
  );
}

function getGrid() {
  const columns = Math.max(4, Math.round(window.innerWidth / 90));
  const rows = Math.max(4, Math.round(window.innerHeight / (window.innerWidth / columns)));
  return { columns, rows };
}

export function shouldSkipBoot() {
  const navigation = performance.getEntriesByType('navigation')[0]?.type;
  // A history traversal should return to the reading position, not replay the intro.
  return navigation === 'back_forward'
    || (navigation !== 'reload' && (window.location.pathname !== '/' || Boolean(window.location.hash)))
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function BootScreen({ onReveal, onDone }) {
  const [exit, setExit] = useState(null);
  const [grid, setGrid] = useState(getGrid);
  const overlay = useRef(null);
  const art = useRef(null);
  const doneRef = useRef(false);
  const pixelBrush = useRef({ frame: 0, point: null, tiles: new Map() });

  const clearBrush = useCallback(() => {
    const brush = pixelBrush.current;
    cancelAnimationFrame(brush.frame);
    brush.frame = 0;
    brush.point = null;
    brush.tiles.forEach((_, tile) => tile.style.removeProperty('translate'));
    brush.tiles.clear();
  }, []);

  function pushPixels(event) {
    if (event.pointerType !== 'mouse' || doneRef.current) return;
    const brush = pixelBrush.current;
    brush.point = { x: event.clientX, y: event.clientY };
    if (brush.frame) return;
    brush.frame = requestAnimationFrame(() => {
      brush.frame = 0;
      const sprite = art.current;
      if (!sprite || !brush.point || doneRef.current) return;
      const box = sprite.getBoundingClientRect();
      const step = box.width / 31;
      if (!step) return;
      const x = (brush.point.x - box.left) / step;
      const y = (brush.point.y - box.top) / step;
      const next = new Map();
      pixelArt.forEach((point, index) => {
        const dx = point.x - x;
        const dy = point.y - y;
        const distance = Math.hypot(dx, dy);
        const radius = 5.5;
        if (distance >= radius) return;
        const strength = step * 3.2 * (1 - distance / radius);
        const offset = distance < 0.05 ? `${strength}px 0`
          : `${(dx / distance * strength).toFixed(2)}px ${(dy / distance * strength).toFixed(2)}px`;
        next.set(sprite.children[index], offset);
      });
      brush.tiles.forEach((_, tile) => { if (!next.has(tile)) tile.style.removeProperty('translate'); });
      next.forEach((offset, tile) => { if (brush.tiles.get(tile) !== offset) tile.style.translate = offset; });
      brush.tiles = next;
    });
  }

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    motion.addEventListener('change', clearBrush);
    return () => {
      motion.removeEventListener('change', clearBrush);
      clearBrush();
    };
  }, [clearBrush]);

  const finish = useCallback((skip = false) => {
    if (doneRef.current) return;
    doneRef.current = true;
    clearBrush();
    const mark = document.querySelector('.brand__mark');
    const from = art.current?.getBoundingClientRect();
    const target = mark?.querySelector('.boot-computer-mark') ?? mark;
    const to = target?.getBoundingClientRect();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const morph = !reduce && mark?.animate && from?.width && to?.width && to?.height
      && to.right > 0 && to.bottom > 0 && to.left < window.innerWidth && to.top < window.innerHeight;
    const duration = reduce ? 0 : skip ? skipMs : exitMs;
    setExit({
      complete: !skip,
      duration,
      mark: morph ? mark : null,
      style: {
        '--boot-exit': duration + 'ms',
        ...(morph && {
          '--boot-dx': (to.left + to.width / 2 - from.left - from.width / 2) + 'px',
          '--boot-dy': (to.top + to.height / 2 - from.top - from.height / 2) + 'px',
          '--boot-scale': Math.min(to.width / from.width, to.height / from.height),
        }),
      },
    });
    onReveal();
  }, [clearBrush, onReveal]);

  useLayoutEffect(() => {
    if (!exit) return undefined;
    // Keep the real mark hidden until the assembled sprite reaches its center.
    const handoff = exit.mark?.animate([
      { opacity: 0, offset: 0 },
      { opacity: 0, offset: 0.76 },
      { opacity: 1, offset: 0.98 },
      { opacity: 1, offset: 1 },
    ], { duration: exit.duration, fill: 'both' });
    // A delayed first paint must not dismiss the sprite before the real mark lands.
    const timer = window.setTimeout(onDone, exit.duration + (handoff ? 120 : 0));
    handoff?.finished.then(onDone, () => {});
    return () => {
      handoff?.cancel();
      window.clearTimeout(timer);
    };
  }, [exit, onDone]);

  useEffect(() => {
    const updateGrid = () => setGrid(getGrid());
    window.addEventListener('resize', updateGrid, { passive: true });
    const surface = overlay.current;
    const stopTouchScroll = (event) => {
      if (event.cancelable) event.preventDefault();
    };
    surface?.addEventListener('touchmove', stopTouchScroll, { passive: false });
    const keydown = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const { key } = event;
      if (key === 'Tab') {
        if (doneRef.current) event.preventDefault();
        return;
      }
      // A focused Skip button still handles Enter or Space natively.
      if ((key === 'Enter' || key === ' ') && event.target?.closest?.('.boot__skip')) return;
      if (key === ' ' || key === 'Spacebar' || key === 'PageDown' || key === 'PageUp'
          || key === 'Home' || key === 'End' || key.startsWith('Arrow')) {
        event.preventDefault();
        return;
      }
      if (!event.defaultPrevented && key !== 'Shift') finish(true);
    };
    window.addEventListener('keydown', keydown);
    return () => {
      surface?.removeEventListener('touchmove', stopTouchScroll);
      window.removeEventListener('resize', updateGrid);
      window.removeEventListener('keydown', keydown);
    };
  }, [finish]);

  const cells = Array.from({ length: grid.columns * grid.rows }, (_, index) => {
    const delay = ((0.77 + randomAt(index, 5) * 0.18) * showMs / 1000).toFixed(2);
    return <span className="boot__cell" key={index} style={{ animationDelay: `${delay}s` }} />;
  });

  return (
    <div ref={overlay} className={`boot${exit ? ' boot--exiting' : ''}${exit?.mark ? ' boot--morphing' : ''}`} style={exit?.style} role="status" aria-label="Loading portfolio">
      <div
        className="boot__cells"
        aria-hidden="true"
        style={{ gridTemplateColumns: `repeat(${grid.columns}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${grid.rows}, minmax(0, 1fr))` }}
      >
        {cells}
      </div>

      <div className="boot__centre">
        <div className="boot__art" ref={art} aria-hidden="true"
          onPointerMove={pushPixels} onPointerLeave={clearBrush}>
          {pixelArt.map((point) => (
            <span
              className={point.className}
              key={point.key}
              style={{ '--pixel-color': point.color, '--pixel-x': point.left, '--pixel-y': point.top, '--pixel-delay': point.delay, '--pixel-dx': point.dx, '--pixel-dy': point.dy }}
            />
          ))}
        </div>
        <BootProgress exit={exit} onComplete={finish} />
      </div>

      <button className="boot__skip" type="button" disabled={Boolean(exit)} onClick={() => finish(true)}>Skip intro</button>
    </div>
  );
}
