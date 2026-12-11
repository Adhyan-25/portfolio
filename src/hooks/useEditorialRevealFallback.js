import { useEffect } from 'react';

const editorial = [
  '.home-projects__heading', '.project-archive > summary', '.project-archive__card',
  '.section:not(.section--story) .section__title', '.about .prose', '.about__interests > h3',
  '.about__interests > ul', '.about__interests > .interest-panel', '.contact__primary',
  '.contact__social > li', '.story-card', '.work-story .work-card__chapter',
  '.work-story .work-card__case > span', '.work-story .work-card__body > p',
].join(', ');

export function useEditorialRevealFallback(enabled) {
  useEffect(() => {
    if (!enabled || window.CSS?.supports('animation-timeline: view()') || !('IntersectionObserver' in window)) return undefined;

    const preference = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const targets = new Map(Array.from(document.querySelectorAll(editorial), (element) => [element, element]));
    const phone = window.matchMedia('(max-width: 42rem)').matches;
    document.querySelectorAll('.section--story').forEach((section) => {
      const title = section.querySelector('.section__title');
      if (title) targets.set(phone ? title : section, title);
    });
    const hero = document.querySelector('.home-story .hero__layout');
    const footer = document.querySelector('.site-footer__inner');
    if (hero) targets.set(hero, hero);
    if (footer) targets.set(footer, footer);
    let observers = [];

    const disconnect = () => {
      observers.forEach((observer) => observer.disconnect());
      observers = [];
      targets.forEach((target) => {
        delete target.dataset.editorialEdge;
        delete target.dataset.editorialReveal;
      });
    };

    const update = (entries) => {
      entries.forEach(({ target, isIntersecting, boundingClientRect, rootBounds }) => {
        const reveal = targets.get(target);
        const above = boundingClientRect.bottom <= (rootBounds?.top ?? 0);
        if (isIntersecting || (target === hero && !above)) delete reveal.dataset.editorialEdge;
        else reveal.dataset.editorialEdge = above ? 'top' : 'bottom';
      });
    };

    const sync = () => {
      disconnect();
      if (!preference.matches) return;
      const mainObserver = new IntersectionObserver(update, { rootMargin: '-56px 0px -48px 0px' });
      const footerObserver = new IntersectionObserver(update);
      observers = [mainObserver, footerObserver];
      targets.forEach((reveal, target) => {
        reveal.dataset.editorialReveal = '';
        (target === footer ? footerObserver : mainObserver).observe(target);
      });
    };

    preference.addEventListener?.('change', sync);
    sync();
    return () => {
      preference.removeEventListener?.('change', sync);
      disconnect();
    };
  }, [enabled]);
}
