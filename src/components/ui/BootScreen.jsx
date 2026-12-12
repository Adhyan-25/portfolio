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

function BootProgress({ exit, onComplete }) {
  const [steps, setSteps] = useState(0);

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
      <div className="boot__bar">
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
  const art = useRef(null);
  const doneRef = useRef(false);

  const finish = useCallback((skip = false) => {
    if (doneRef.current) return;
    doneRef.current = true;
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
  }, [onReveal]);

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
    const skip = () => finish(true);
    window.addEventListener('keydown', skip);
    return () => {
      window.removeEventListener('resize', updateGrid);
      window.removeEventListener('keydown', skip);
    };
  }, [finish]);

  const cells = Array.from({ length: grid.columns * grid.rows }, (_, index) => {
    const delay = ((0.77 + randomAt(index, 5) * 0.18) * showMs / 1000).toFixed(2);
    return <span className="boot__cell" key={index} style={{ animationDelay: `${delay}s` }} />;
  });

  return (
    <div className={`boot${exit ? ' boot--exiting' : ''}${exit?.mark ? ' boot--morphing' : ''}`} style={exit?.style} role="status" aria-label="Loading portfolio">
      <div
        className="boot__cells"
        aria-hidden="true"
        style={{ gridTemplateColumns: `repeat(${grid.columns}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${grid.rows}, minmax(0, 1fr))` }}
      >
        {cells}
      </div>

      <div className="boot__centre">
        <div className="boot__art" ref={art} aria-hidden="true">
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
