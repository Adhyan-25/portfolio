import { useEffect, useRef } from 'react';

const lifetime = 820;
const surface = '.work-story__notebook-cover-front, .work-story__notebook-cover-back, .work-story__notebook-front, .work-story__notebook-back';

export function NotebookInk() {
  return <canvas width={1} height={1} className="work-story__notebook-ink" aria-hidden="true" />;
}

export function useNotebookInk() {
  const ref = useRef(null);
  useEffect(() => {
    const book = ref.current;
    const media = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    const strokes = new Map();
    let frame = 0;
    let last = null;

    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      last = null;
      strokes.forEach(({ ctx }, canvas) => ctx.clearRect(0, 0, canvas.width, canvas.height));
      strokes.clear();
    }

    function paint(now) {
      frame = 0;
      strokes.forEach((stroke, canvas) => {
        const { ctx, ink } = stroke;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        stroke.points = stroke.points.filter(({ t }) => now - t < lifetime);
        if (!stroke.points.length) {
          strokes.delete(canvas);
          return;
        }
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        for (const { x, y, fromX, fromY, t } of stroke.points) {
          ctx.globalAlpha = 0.68 * Math.max(0, 1 - (now - t) / lifetime) ** 1.6;
          ctx.beginPath();
          ctx.moveTo(fromX, fromY);
          ctx.lineTo(x, y);
          ctx.stroke();
        }
      });
      if (strokes.size) frame = requestAnimationFrame(paint);
    }

    function endStroke() {
      last = null;
    }

    function move(event) {
      if (event.pointerType !== 'mouse' || !media.matches) return;
      const face = event.target instanceof Element && event.target.matches(surface) && event.target;
      const canvas = face && face.querySelector(':scope > .work-story__notebook-ink');
      if (!canvas) {
        endStroke();
        return;
      }
      let stroke = strokes.get(canvas);
      if (!stroke) {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        if (!width || !height) return;
        if (canvas.width !== width) canvas.width = width;
        if (canvas.height !== height) canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const style = getComputedStyle(face);
        const ink = style.getPropertyValue('--notebook-dark-hover-ink').trim()
          || style.getPropertyValue('--notebook-hover-ink').trim();
        stroke = { ctx, ink, points: [] };
        strokes.set(canvas, stroke);
      }
      // Native hit-testing gives coordinates in the rotating face, not its
      // screen-aligned bounding box. The ink turns with the page.
      const x = event.offsetX - canvas.offsetLeft;
      const y = event.offsetY - canvas.offsetTop;
      const t = performance.now();
      const distance = last?.canvas === canvas ? Math.hypot(x - last.x, y - last.y) : Infinity;
      if (distance < 1) return;
      const join = distance < 96 && t - last.t < 140;
      stroke.points.push({ x, y, t, fromX: join ? last.x : x - 0.25, fromY: join ? last.y : y });
      if (stroke.points.length > 160) stroke.points.shift();
      last = { canvas, x, y, t };
      if (!frame) frame = requestAnimationFrame(paint);
    }

    book.addEventListener('pointermove', move, { passive: true });
    book.addEventListener('pointerleave', endStroke);
    window.addEventListener('scroll', endStroke, { passive: true });
    window.addEventListener('resize', reset, { passive: true });
    media.addEventListener('change', reset);
    return () => {
      book.removeEventListener('pointermove', move);
      book.removeEventListener('pointerleave', endStroke);
      window.removeEventListener('scroll', endStroke);
      window.removeEventListener('resize', reset);
      media.removeEventListener('change', reset);
      reset();
    };
  }, []);

  return ref;
}
