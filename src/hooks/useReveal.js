import { useEffect } from 'react';

// Marked blocks slide in from their own side the first time they are reached.
// Nothing is hidden until this runs, and anything already on screen stays put.
export function useReveal(route) {
  useEffect(() => {
    if (!route || !('IntersectionObserver' in window)
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        target.dataset.arrived = '';
        observer.unobserve(target);
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    const targets = [...document.querySelectorAll('[data-reveal]')];
    const tops = targets.map((target) => target.getBoundingClientRect().top);
    targets.forEach((target, index) => {
      if (tops[index] < window.innerHeight) return;
      target.dataset.waiting = '';
      observer.observe(target);
    });
    const release = ({ target }) => target.closest?.('[data-waiting]')?.setAttribute('data-arrived', '');
    document.addEventListener('focusin', release);
    return () => {
      observer.disconnect();
      document.removeEventListener('focusin', release);
      targets.forEach((target) => { delete target.dataset.waiting; });
    };
  }, [route]);
}
