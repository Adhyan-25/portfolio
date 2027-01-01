import { useLayoutEffect, useRef } from 'react';
import { pixelArt } from './pixelArt.js';
import { timingCurve } from '../../../utils/timingCurve.js';

const land = timingCurve(.2, .8, .2, 1);
const settle = timingCurve(.5, 0, .62, 1);
const depth = 4; // how many art pixels thick the computer is

const shade = (hex, amount) => '#' + [1, 3, 5].map((i) =>
  Math.round(parseInt(hex.slice(i, i + 2), 16) * amount).toString(16).padStart(2, '0')).join('');

// The pixel computer as real blocks. It builds while turning, and ends square to
// the viewer, where it is exactly the flat mark that flies into the header.
export default function BootPixels({ turnMs, exiting }) {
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
    const styles = getComputedStyle(sprite);
    // Only the right and top sides ever face the viewer, so one order is always back to front.
    const blocks = [...pixelArt].sort((a, b) => b.y - a.y || a.x - b.x).map((tile) => {
      const front = styles.getPropertyValue(tile.color).trim();
      return { ...tile, front, side: shade(front, .62), top: shade(front, .86) };
    });
    let frame = 0;
    let scale = 1;
    const start = performance.now();

    function measure() {
      const { width, height } = sprite.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      // The canvas is twice the sprite each way, so blocks can fly in from outside it.
      surface.width = Math.round(width * 2 * ratio);
      surface.height = Math.round(height * 2 * ratio);
      scale = width * ratio / 31;
    }

    function paint(now, flat = false) {
      const elapsed = now - start;
      const left = flat ? 0 : 1 - settle(elapsed / turnMs);
      const yaw = -1.25 * left;
      const pitch = .5 * left;
      const [ca, sa, cb, sb] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
      const centerX = surface.width / 2;
      const centerY = surface.height / 2;
      const spot = (x, y, z) => {
        const away = -x * sa + z * ca;
        return [centerX + (x * ca + z * sa) * scale, centerY + (y * cb + away * sb) * scale];
      };
      const face = (color, ...corners) => {
        context.fillStyle = color;
        context.beginPath();
        corners.forEach(([x, y], index) => (index ? context.lineTo(x, y) : context.moveTo(x, y)));
        context.fill();
      };
      context.clearRect(0, 0, surface.width, surface.height);
      for (const block of blocks) {
        const progress = flat ? 1 : land((elapsed - block.delay * turnMs) / (turnMs * .32));
        if (progress <= 0) continue;
        const away = 1 - progress;
        // A hair of overlap hides the seams between neighbours.
        const half = .5 * progress + .02;
        const x = block.x - 15.5 + block.dx * away;
        const y = block.y - 10 + block.dy * away;
        const near = depth / 2 + block.dz * away;
        const far = near - depth * progress;
        const a = spot(x - half, y - half, near);
        const b = spot(x + half, y - half, near);
        const c = spot(x + half, y + half, near);
        const d = spot(x - half, y + half, near);
        if (left > .002) {
          face(block.top, a, b, spot(x + half, y - half, far), spot(x - half, y - half, far));
          face(block.side, b, c, spot(x + half, y + half, far), spot(x + half, y - half, far));
        }
        face(block.front, a, b, c, d);
      }
      if (!flat && elapsed < turnMs) frame = requestAnimationFrame(paint);
    }

    measure();
    const observer = new ResizeObserver(() => { measure(); paint(performance.now()); });
    observer.observe(sprite);
    frame = requestAnimationFrame(paint);
    finish.current = () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      paint(performance.now(), true);
    };
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [turnMs]);

  useLayoutEffect(() => {
    if (exiting) finish.current?.();
  }, [exiting]);

  return <canvas ref={canvas} />;
}
