import { useEffect, useRef, useState } from 'react';
import { featuredPreviewProjects as featured, initialPreviewProject, projects } from '../../data/projects.js';

const holdMs = 3400;
const hoverIntentMs = 90;

// One project is lit at a time. Pointing at a building, or tabbing to it, shows
// its preview. Until then the lights make a single tour of the featured projects.
export function useHeroStreet(introReady) {
  const first = initialPreviewProject?.slug ?? projects[0]?.slug ?? null;
  const [wanted, setWanted] = useState(first);
  const [shown, setShown] = useState(first);
  const [touring, setTouring] = useState(true);
  const [visible, setVisible] = useState(false);
  const stops = useRef(featured.length);
  const intent = useRef(0);
  const frame = useRef(null);
  const row = useRef(null);

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (still.matches) setTouring(false);
    if (!frame.current || !('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.4 });
    observer.observe(frame.current);
    return () => { observer.disconnect(); clearTimeout(intent.current); };
  }, []);

  useEffect(() => {
    if (!touring || !introReady || !visible || shown !== wanted || featured.length < 2) return undefined;
    const timer = setTimeout(() => {
      if (document.visibilityState !== 'visible') return;
      stops.current -= 1;
      const index = featured.findIndex(({ slug }) => slug === shown);
      setWanted(featured[(index + 1) % featured.length].slug);
      if (stops.current <= 0) setTouring(false);
    }, holdMs);
    return () => clearTimeout(timer);
  }, [touring, introReady, visible, shown, wanted]);

  // On narrow screens the street is wider than the page; keep the lit building in sight.
  useEffect(() => {
    const street = row.current;
    if (!touring || !street || street.scrollWidth <= street.clientWidth + 4) return;
    const lit = street.querySelector('[data-lit]');
    if (!lit) return;
    const box = lit.getBoundingClientRect();
    const middle = box.left + box.width / 2 - street.getBoundingClientRect().left - street.clientWidth / 2;
    street.scrollBy({ left: middle, behavior: 'smooth' });
  }, [shown, touring]);

  const show = (slug) => {
    clearTimeout(intent.current);
    setTouring(false);
    setWanted(slug);
  };

  return {
    frame, row, shown, wanted, show, touring,
    arrive: setShown,
    pause: () => setTouring(false),
    toggleTour: () => {
      stops.current = featured.length;
      setTouring((on) => !on);
    },
    address: (slug) => ({
      onPointerEnter: (event) => {
        if (event.pointerType !== 'mouse') return;
        clearTimeout(intent.current);
        intent.current = setTimeout(() => show(slug), hoverIntentMs);
      },
      onPointerLeave: () => clearTimeout(intent.current),
      onFocus: () => show(slug),
    }),
  };
}
