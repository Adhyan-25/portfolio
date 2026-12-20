import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { config } from '../../config.js';
import BootProgress from './boot/BootProgress.jsx';
import { pixelArt, randomAt } from './boot/pixelArt.js';

const { showMs, exitMs, skipMs } = config.boot;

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
