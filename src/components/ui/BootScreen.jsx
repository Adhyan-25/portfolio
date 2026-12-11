import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { config } from '../../config.js';

const { showMs, exitMs, skipMs } = config.boot;

// These filled paths are the same 31 × 20 sprite as the navigation mark.
function ComputerSprite() {
  return (
    <svg className="boot__sprite" viewBox="0 0 31 20" shapeRendering="crispEdges" focusable="false">
      <path fill="var(--boot-pixel-ink)" d="M2 0h20v14H2z M10 14h4v2h-4z M7 16h10v2H7z M3 18h17v2H3z M24 12h5v6h-5z M29 13h1v1h-1z M30 14h1v2h-1z M29 16h1v1h-1z M23 18h7v1h-7z" />
      <path fill="var(--boot-pixel-gold)" d="M3 1h18v12H3z M8 16h8v1H8z M25 13h3v1h-3z M25 10h1v1h-1z M26 9h1v1h-1z M27 10h1v1h-1z" />
      <path fill="var(--boot-pixel-screen)" d="M4 2h16v9H4z M18 12h1v1h-1z" />
      <path fill="var(--boot-pixel-deep)" d="M6 3h1v1H6z M7 4h1v1H7z M8 5h1v1H8z M7 6h1v1H7z M6 7h1v1H6z" />
      <path fill="var(--boot-pixel-bright)" d="M11 3h6v1h-6z M16 5h2v1h-2z M15 7h3v1h-3z" />
      <path fill="var(--boot-pixel-mid)" d="M11 5h4v1h-4z M11 7h3v1h-3z M25 14h1v3h-1z M4 18h1v1H4z M6 18h1v1H6z M8 18h1v1H8z M10 18h1v1h-1z M12 18h1v1h-1z M14 18h1v1h-1z M16 18h1v1h-1z M18 18h1v1h-1z" />
      <path fill="var(--boot-pixel-ink)" d="M6 9h2v1H6z" />
    </svg>
  );
}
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

export function shouldSkipBoot() {
  const isRefresh = performance.getEntriesByType('navigation')[0]?.type === 'reload';
  return (!isRefresh && (window.location.pathname !== '/' || Boolean(window.location.hash)))
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function BootScreen({ onReveal, onDone }) {
  const [exit, setExit] = useState(null);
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
    const skip = () => finish(true);
    window.addEventListener('keydown', skip);
    return () => {
      window.removeEventListener('keydown', skip);
    };
  }, [finish]);

  return (
    <div className={`boot${exit ? ' boot--exiting' : ''}${exit?.mark ? ' boot--morphing' : ''}`} style={exit?.style} role="status" aria-label="Loading portfolio">
      <div className="boot__centre">
        <div className="boot__art" ref={art} aria-hidden="true">
          <ComputerSprite />
        </div>
        <BootProgress exit={exit} onComplete={finish} />
      </div>

      <button className="boot__skip" type="button" disabled={Boolean(exit)} onClick={() => finish(true)}>Skip intro</button>
    </div>
  );
}
