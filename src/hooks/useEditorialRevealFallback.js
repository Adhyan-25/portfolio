import { useEffect } from 'react';

const editorial = [
  '.home-projects__heading', '.project-archive > h3.project-archive__heading', '.project-archive__card',
  '.section:not(.section--story) .section__title', '.about .prose', '.about__interests > h3',
  '.about__interests > ul', '.about__interests > .interest-panel', '.contact__primary',
  '.contact__social > li', '.story-card',
  '.work-story .work-card__case > span',
].join(', ');

const chapterTitle = '.home-projects__heading, .section__title';
const sectionText = editorial.split(', ').filter((selector) => !selector.startsWith('.project-archive')).concat('.section__title').join(', ');

const projectLead = '.project-page__lead :is(h1, .project-page__subtitle, .project-page__description, .project-page__cover)';
const projectEditorial = [
  '.project-page__section-heading > h2', '.project-page__overview > h2', '.project-readme__heading h2',
  '.project > :is(.project__highlight, .project__disclaimer, .project__notes, .subhead, .tags, .steps)',
  '.project .features > .feature', '.arch figcaption', '.demo__head',
].join(', ');
export function useEditorialRevealFallback(route) {
  useEffect(() => {
    if (!route || window.CSS?.supports('animation-timeline: view()') || !('IntersectionObserver' in window)) return undefined;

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
    const isProject = route !== 'home';
    let observers = [];
    let additions;

    const disconnect = () => {
      additions?.disconnect();
      observers.forEach((observer) => observer.disconnect());
      observers = [];
      targets.forEach((target) => {
        delete target.dataset.editorialEdge;
        delete target.dataset.editorialReveal;
        delete target.dataset.editorialText;
        delete target.dataset.editorialTitle;
        delete target.dataset.editorialCinematic;
      });
    };

    const update = (entries) => {
      entries.forEach(({ target, isIntersecting, boundingClientRect, rootBounds }) => {
        const reveal = targets.get(target);
        const above = boundingClientRect.bottom <= (rootBounds?.top ?? 0);
        const departureOnly = target === hero || (isProject && target.matches(projectLead));
        if (isIntersecting || (departureOnly && !above)) delete reveal.dataset.editorialEdge;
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
        if (isProject && reveal.matches(projectLead + ', ' + projectEditorial)) reveal.dataset.editorialCinematic = '';
        (target === footer ? footerObserver : isTitle ? titleObserver : reveal.matches('#about .prose') ? proseObserver : mainObserver).observe(target);
      });
      if (isProject) {
        const observeProject = () => {
          document.querySelectorAll(`${projectLead}, ${projectEditorial}`).forEach((target) => {
            if (target.dataset.editorialReveal !== undefined) return;
            targets.set(target, target);
            target.dataset.editorialReveal = '';
            target.dataset.editorialCinematic = '';
            mainObserver.observe(target);
          });
        };
        observeProject();
        // Case-study bundles may arrive after the route.
        additions = new MutationObserver(observeProject);
        const main = document.querySelector('main');
        if (main) additions.observe(main, { childList: true, subtree: true });
      }
    };

    preference.addEventListener?.('change', sync);
    sync();
    return () => {
      preference.removeEventListener?.('change', sync);
      disconnect();
    };
  }, [route]);
}
