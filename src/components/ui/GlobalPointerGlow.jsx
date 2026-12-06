import { useEffect, useRef } from 'react';

export default function GlobalPointerGlow() {
  const glowRef = useRef(null);

  useEffect(() => {
    const glow = glowRef.current;
    const noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const noHover = window.matchMedia('(hover: none), (pointer: coarse)').matches;
    if (!glow || noMotion || noHover) return undefined;

    let frame = 0;
    let x = 0;
    let y = 0;
    const move = (event) => {
      if (event.pointerType === 'touch') return;
      x = event.clientX;
      y = event.clientY;
      glow.dataset.active = 'true';
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        glow.style.setProperty('--pointer-x', `${x}px`);
        glow.style.setProperty('--pointer-y', `${y}px`);
        frame = 0;
      });
    };
    const leave = (event) => {
      if (!event.relatedTarget) glow.dataset.active = 'false';
    };

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerout', leave, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerout', leave);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return <div ref={glowRef} className="global-pointer-glow" aria-hidden="true" />;
}
