import { useEffect } from 'react';

export default function ScrollProgress() {
  useEffect(() => {
    const root = document.documentElement;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;

    const update = () => {
      frame = 0;
      const scrollable = Math.max(root.scrollHeight - window.innerHeight, 0);
      const progress = scrollable ? window.scrollY / scrollable : 0;
      root.style.setProperty('--scroll-progress', String(progress));
      root.style.setProperty('--hero-scroll-offset', reducedMotion
        ? '0px'
        : `${Math.min(Math.round(window.scrollY * 0.055), 54)}px`);
    };
    const scheduleUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return <div className="scroll-progress" aria-hidden="true" />;
}
