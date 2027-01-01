import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { config, STORAGE_KEYS } from '../../config.js';
import { featuredPreviewProjects as projects } from '../../data/projects.js';
import { irisHole, reach } from '../../utils/pixelIris.js';
import { Building } from '../city/City.jsx';
import BootPixels from './boot/BootPixels.jsx';

const { showMs, exitMs, skipMs } = config.boot;

function seenThisSession() {
  try { return sessionStorage.getItem(STORAGE_KEYS.introSeen) === '1'; } catch { return false; }
}

export function shouldSkipBoot() {
  const navigation = performance.getEntriesByType('navigation')[0]?.type;
  // A history traversal should return to the reading position, not replay the intro.
  return navigation === 'back_forward'
    || (navigation !== 'reload' && (window.location.pathname !== '/' || Boolean(window.location.hash) || seenThisSession()))
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function BootScreen({ onReveal, onDone }) {
  const [exit, setExit] = useState(null);
  const [lit, setLit] = useState(0);
  const night = useRef(null);
  const overlay = useRef(null);
  const art = useRef(null);
  const doneRef = useRef(false);

  const finish = useCallback((skip = false) => {
    if (doneRef.current) return;
    doneRef.current = true;
    try { sessionStorage.setItem(STORAGE_KEYS.introSeen, '1'); } catch { /* Private mode: it simply plays again. */ }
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
    // Night opens around the computer in square steps.
    const { clientWidth: width, clientHeight: height } = night.current;
    const from = art.current.getBoundingClientRect();
    const x = from.left + from.width / 2;
    const y = from.top + from.height / 2;
    const cell = Math.max(14, Math.round(Math.max(width, height) / 64));
    const steps = 14;
    const iris = exit.duration > 0 ? night.current.animate?.(Array.from({ length: steps + 1 }, (_, step) => ({
      clipPath: irisHole(width, height, x, y, reach(width, height, x, y) * 1.06 * (step / steps) ** 1.5, cell),
      easing: 'steps(1, end)',
    })), { duration: exit.duration * .82, fill: 'both' }) : null;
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
      iris?.cancel();
      window.clearTimeout(timer);
    };
  }, [exit, onDone]);

  useEffect(() => {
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
      window.removeEventListener('keydown', keydown);
    };
  }, [finish]);

  // One building lights per step. Each deadline comes from the original start,
  // so late callbacks never stretch the intro.
  useEffect(() => {
    if (exit) return undefined;
    const start = performance.now();
    const interval = showMs / (projects.length + 1);
    let timer;
    const tick = () => {
      const elapsed = performance.now() - start;
      if (elapsed >= showMs) { finish(); return; }
      const count = Math.floor(elapsed / interval);
      setLit(count);
      timer = setTimeout(tick, Math.ceil((count + 1) * interval - elapsed));
    };
    timer = setTimeout(tick, interval);
    return () => clearTimeout(timer);
  }, [exit, finish]);

  const count = exit?.complete ? projects.length : lit;
  return (
    <div ref={overlay} className={`boot${exit ? ' boot--exiting' : ''}${exit?.mark ? ' boot--morphing' : ''}`} style={exit?.style} role="status" aria-label="Loading portfolio">
      <div className="boot__night" ref={night} aria-hidden="true">
        <i className="boot__stars" />
        <p className="boot__count">{Math.round(count * 100 / projects.length)}%</p>
        <div className="street street--night boot__street">
          <div className="street__row">
            {projects.map(({ slug }, index) => <span key={slug} data-lit={index < count || undefined}><Building slug={slug} /></span>)}
          </div>
        </div>
        <div className="pavement" />
      </div>

      <div className="boot__art" ref={art} aria-hidden="true">
        <BootPixels turnMs={showMs * .88} exiting={Boolean(exit)} />
      </div>

      <button className="boot__skip" type="button" disabled={Boolean(exit)} onClick={() => finish(true)}>Skip intro</button>
    </div>
  );
}
