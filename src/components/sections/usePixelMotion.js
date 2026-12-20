import { useEffect, useRef } from 'react';
import { aimBrush, paintBrush } from './pixelBrush.js';

export function usePixelMotion(contentKey) {
  const heading = useRef(null);
  const pointer = useRef({ active: new Map(), frame: 0, timer: 0, contact: null, reduced: false });
  const state = pointer.current;

  function draw(now) {
    state.frame = 0;
    // Advance the previous target even when fresh pointer input arrives every frame.
    const moving = paintBrush(state.active, now);
    if (state.pending && heading.current) {
      aimBrush(heading.current, state.point, state.active, now);
      state.pending = false;
      if (state.active.size) state.frame = requestAnimationFrame(draw);
    } else if (moving) {
      state.frame = requestAnimationFrame(draw);
    }
  }

  function queue(event) {
    if (state.reduced) return;
    clearTimeout(state.timer);
    state.point = event ? { x: event.clientX, y: event.clientY } : null;
    state.pending = true;
    if (!state.frame) state.frame = requestAnimationFrame(draw);
  }

  function clear() {
    state.contact = null;
    queue(null);
  }

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stop = () => {
      cancelAnimationFrame(state.frame);
      clearTimeout(state.timer);
      state.frame = 0;
      state.pending = false;
      state.contact = null;
      for (const [path, { bitmap }] of state.active) path.setAttribute('d', bitmap.ink);
      state.active.clear();
    };
    const sync = () => {
      state.reduced = media.matches;
      if (state.reduced) stop();
    };
    sync();
    media.addEventListener('change', sync);
    return () => {
      media.removeEventListener('change', sync);
      stop();
    };
  }, [contentKey]);

  function leave(event) {
    if (event.pointerType === 'mouse' || state.contact?.id === event.pointerId) clear();
  }

  return {
    heading,
    clear,
    pointerEvents: {
      onPointerMove(event) {
        if (event.pointerType === 'mouse' || state.contact?.id === event.pointerId) queue(event);
      },
      onPointerDown(event) {
        if (state.reduced || event.pointerType === 'mouse' || !event.isPrimary) return;
        state.contact = { id: event.pointerId, start: performance.now() };
        queue(event);
      },
      onPointerUp(event) {
        if (state.contact?.id !== event.pointerId) return;
        const quickTap = performance.now() - state.contact.start < 130;
        state.contact = null;
        if (quickTap) state.timer = setTimeout(clear, 105);
        else clear();
      },
      onPointerLeave: leave,
      onPointerCancel: leave,
    },
  };
}
