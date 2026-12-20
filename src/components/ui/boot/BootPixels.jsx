import { useLayoutEffect, useRef } from 'react';
import { pixelArt } from './pixelArt.js';

// Sample the original CSS timing curves once, then look up each tile's progress.
function timingCurve(x1, y1, x2, y2) {
  const bezier = (a, b, t) => 3 * (1 - t) * t * ((1 - t) * a + t * b) + t ** 3;
  const samples = new Float32Array(1001);
  let index = 0;
  for (let i = 0; i <= 2000; i++) {
    const t = i / 2000;
    const x = Math.round(bezier(x1, x2, t) * 1000);
    while (index <= x) samples[index++] = bezier(y1, y2, t);
  }
  return (progress) => progress >= 1 ? 1 : samples[Math.max(0, Math.round(progress * 1000))];
}

const assemble = timingCurve(.2, .8, .2, 1);
const easeOut = timingCurve(0, 0, .58, 1);

function updateBrush(tile, pointer, step, now) {
  const dx = tile.x - pointer.x;
  const dy = tile.y - pointer.y;
  const distance = Math.hypot(dx, dy);
  const force = step * 3.2 * Math.max(0, 1 - distance / 5.5);
  const x = distance < .05 ? force : dx / distance * force;
  const y = distance < .05 ? 0 : dy / distance * force;
  if (tile.targetX === x && tile.targetY === y) return;
  tile.startX = tile.brushX;
  tile.startY = tile.brushY;
  tile.targetX = x;
  tile.targetY = y;
  tile.changed = now;
}

export default function BootPixels({ exiting }) {
  const canvas = useRef(null);
  const finish = useRef(null);

  useLayoutEffect(() => {
    const surface = canvas.current;
    const sprite = surface.parentElement;
    const context = surface.getContext('2d');
    if (!context) {
      sprite.style.background = 'url(/images/pixel-computer.svg) center / contain no-repeat';
      return undefined;
    }
    const tiles = pixelArt.map(point => ({
      ...point, brushX: 0, brushY: 0, targetX: 0, targetY: 0, changed: null,
    }));
    let frame;
    let bounds;
    let ratio;
    let pointer;
    let resize = true;
    const start = performance.now();

    // The canvas covers the flight area, but the parent keeps the exact logo bounds
    // for the existing animation into the header.
    function measure() {
      bounds = sprite.getBoundingClientRect();
      ratio = window.devicePixelRatio || 1;
      const width = document.documentElement.clientWidth;
      const height = window.innerHeight;
      surface.width = Math.round(width * ratio);
      surface.height = Math.round(height * ratio);
      Object.assign(surface.style, {
        left: -bounds.left + 'px', top: -bounds.top + 'px', width: width + 'px', height: height + 'px',
      });
      const styles = getComputedStyle(sprite);
      const colors = new Map();
      for (const tile of tiles) {
        if (!colors.has(tile.color)) colors.set(tile.color, styles.getPropertyValue(tile.color).trim());
        tile.ink = colors.get(tile.color);
      }
      resize = false;
    }

    function paint(now, settled = false) {
      if (resize) measure();
      const elapsed = now - start;
      const step = bounds.width / 31;
      context.clearRect(0, 0, surface.width, surface.height);
      for (const tile of tiles) {
        const age = elapsed - tile.delay;
        if (!settled && age < 0) continue;
        if (pointer) updateBrush(tile, pointer, step, now);
        if (tile.changed !== null) {
          const fraction = easeOut((now - tile.changed) / 150);
          tile.brushX = tile.startX + (tile.targetX - tile.startX) * fraction;
          tile.brushY = tile.startY + (tile.targetY - tile.startY) * fraction;
          if (fraction === 1) tile.changed = null;
        }
        const progress = settled ? 1 : assemble(age / 750);
        const steam = !settled && tile.steam && elapsed >= 2600
          ? Math.floor(((elapsed - 2600) % 1600) / 400) / 4 : 0;
        if (!settled && tile.blink && elapsed >= 2600 && (elapsed - 2600) % 1000 >= 500) continue;
        const x = bounds.left + tile.x * step + tile.dx * (1 - progress) + (settled ? 0 : tile.brushX);
        const y = bounds.top + tile.y * step + tile.dy * (1 - progress) + (settled ? 0 : tile.brushY) - steam * 24;
        const half = step * (.3 + .7 * progress) / 2;
        const left = Math.round((x - half) * ratio);
        const top = Math.round((y - half) * ratio);
        context.fillStyle = tile.ink;
        context.globalAlpha = progress * (1 - steam);
        context.fillRect(left, top, Math.round((x + half) * ratio) - left, Math.round((y + half) * ratio) - top);
      }
      pointer = null;
      if (!settled) frame = requestAnimationFrame(paint);
    }

    const move = event => {
      if (!bounds || event.pointerType !== 'mouse') return;
      const step = bounds.width / 31;
      pointer = { x: (event.clientX - bounds.left) / step, y: (event.clientY - bounds.top) / step };
    };
    const leave = () => { pointer = { x: -100, y: -100 }; };
    const observer = new ResizeObserver(() => { resize = true; });
    observer.observe(sprite);
    observer.observe(sprite.parentElement);
    sprite.addEventListener('pointermove', move);
    sprite.addEventListener('pointerleave', leave);
    frame = requestAnimationFrame(paint);
    finish.current = () => {
      cancelAnimationFrame(frame);
      paint(performance.now(), true);
    };
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      sprite.removeEventListener('pointermove', move);
      sprite.removeEventListener('pointerleave', leave);
    };
  }, []);

  useLayoutEffect(() => {
    if (exiting) finish.current?.();
  }, [exiting]);

  return <canvas ref={canvas} />;
}
