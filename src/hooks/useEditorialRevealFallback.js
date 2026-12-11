import { useEffect } from 'react';

const editorial = [
  '.home-projects__heading', '.project-archive > summary', '.project-archive__card',
  '.section:not(.section--story) .section__title', '.about .prose', '.about__interests > h3',
  '.about__interests > ul', '.about__interests > .interest-panel', '.contact__primary',
  '.contact__social > li', '.story-card', '.work-story .work-card__chapter',
  '.work-story .work-card__case > span', '.work-story .work-card__body > p',
].join(', ');

const chapterTitle = '.home-projects__heading, .section__title';
const sectionText = editorial.split(', ').filter((selector) => !selector.startsWith('.project-archive')).concat('.section__title').join(', ');

export function useEditorialRevealFallback(enabled) {
  useEffect(() => {
    if (!enabled || window.CSS?.supports('animation-timeline: view()') || !('IntersectionObserver' in window)) return undefined;

    const preference = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const targets = new Map(Array.from(document.querySelectorAll(editorial), (element) => [element, element]));
    const phone = window.matchMedia('(max-width: 53rem)').matches;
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
        delete target.dataset.editorialText;
        delete target.dataset.editorialTitle;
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
      const header = document.querySelector('.site-header')?.offsetHeight ?? 56;
      const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const mainObserver = new IntersectionObserver(update, { rootMargin: [-(header + 2 * rem), 0, -2.5 * rem, 0].map((value) => value + 'px').join(' ') });
      const titleInset = Math.min(8 * rem, Math.max(4.5 * rem, window.innerHeight * 0.15));
      const titleObserver = new IntersectionObserver(update, { rootMargin: [-(header + 1.5 * rem), 0, -titleInset, 0].map((value) => value + 'px').join(' ') });
      const proseInset = Math.min(12 * rem, Math.max(5 * rem, window.innerHeight * 0.23));
      const proseObserver = new IntersectionObserver(update, { rootMargin: [-(header + 2 * rem), 0, -proseInset, 0].map((value) => value + 'px').join(' ') });
      const footerObserver = new IntersectionObserver(update);
      observers = [mainObserver, titleObserver, proseObserver, footerObserver];
      targets.forEach((reveal, target) => {
        reveal.dataset.editorialReveal = '';
        if (reveal.matches(sectionText)) reveal.dataset.editorialText = '';
        const isTitle = reveal.matches(chapterTitle);
        if (isTitle) reveal.dataset.editorialTitle = '';
        (target === footer ? footerObserver : isTitle ? titleObserver : reveal.matches('#about .prose') ? proseObserver : mainObserver).observe(target);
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
