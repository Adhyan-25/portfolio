import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { config } from '../../../config.js';

const { showMs } = config.boot;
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


export default function BootProgress({ exit, onComplete }) {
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
    const interval = showMs / blockCount;
    let timer;
    function tick() {
      // Schedule only changes to the 24 blocks. Derive each deadline from the
      // original start so late callbacks never stretch the intro.
      const elapsed = performance.now() - start;
      if (elapsed >= showMs) return onComplete();
      const next = Math.floor(elapsed / interval);
      setSteps(next);
      timer = setTimeout(tick, Math.ceil((next + 1) * interval - elapsed));
    }
    timer = setTimeout(tick, interval);
    return () => clearTimeout(timer);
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
