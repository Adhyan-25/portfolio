import { useEffect, useRef } from 'react';

export default function ScrollProgress() {
  const bar = useRef(null);

  useEffect(() => {
    const indicator = bar.current;
    const preview = document.querySelector('.hero-projects');
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    let frame = 0;
    let previousOffset;
    let scrollable = 0;

    const update = () => {
      frame = 0;
      const scroll = Math.max(0, window.scrollY);
      const progress = scrollable ? Math.min(scroll / scrollable, 1) : 0;
      indicator.style.transform = `scaleX(${progress})`;

      const offset = Math.min(Math.round(scroll * 0.14), 72);
      if (preview && offset !== previousOffset) {
        preview.style.setProperty('--hero-scroll-offset', `${offset}px`);
        previousOffset = offset;
      }
    };
    const schedule = () => {
      if (motion.matches && !frame) frame = requestAnimationFrame(update);
    };
    const measure = () => {
      scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);
      schedule();
    };
    const syncMotion = () => {
      if (motion.matches) {
        window.addEventListener('scroll', schedule, { passive: true });
        measure();
      } else {
        window.removeEventListener('scroll', schedule);
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(document.body);
    window.addEventListener('resize', measure, { passive: true });
    motion.addEventListener('change', syncMotion);
    syncMotion();
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', measure);
      motion.removeEventListener('change', syncMotion);
      resizeObserver.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return <div className="scroll-progress" ref={bar} aria-hidden="true" />;
}
