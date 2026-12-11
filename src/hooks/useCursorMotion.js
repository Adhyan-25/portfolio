import { useEffect } from 'react';

const cards = '.hero-projects, .work-card, .work-story__stage, .project-archive a, .feature, .interest-panel, .project-page__cover, .arch, .demo';
const headings = 'main h1, main h2:not(.section__title, #projects-title), .work-card h3';

export function useCursorMotion() {
  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let card;
    let heading;
    let pointer;
    let frame = 0;

    function moveSpot(previous, next, kind) {
      if (previous !== next) previous?.removeAttribute(kind);
      if (!next) return;
      const rect = next.getBoundingClientRect();
      next.setAttribute(kind, '');
      next.style.setProperty('--spot-x', `${pointer.clientX - rect.left}px`);
      next.style.setProperty('--spot-y', `${pointer.clientY - rect.top}px`);
    }

    function update() {
      frame = 0;
      const nextCard = pointer.target.closest(cards);
      const nextHeading = pointer.target.closest(headings);
      const rect = nextHeading?.getBoundingClientRect();
      const insideHeading = rect && pointer.clientX >= rect.left && pointer.clientX <= rect.right
        && pointer.clientY >= rect.top && pointer.clientY <= rect.bottom;
      moveSpot(card, nextCard, 'data-cursor-card');
      moveSpot(heading, insideHeading ? nextHeading : null, 'data-cursor-heading');
      card = nextCard;
      heading = insideHeading ? nextHeading : null;
    }

    function track(event) {
      if (event.pointerType !== 'mouse' || !(event.target instanceof Element)) return;
      pointer = event;
      if (!frame) frame = requestAnimationFrame(update);
    }

    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      card?.removeAttribute('data-cursor-card');
      heading?.removeAttribute('data-cursor-heading');
      card = heading = null;
    }

    function sync() {
      if (media.matches) document.addEventListener('pointermove', track, { passive: true });
      else {
        document.removeEventListener('pointermove', track);
        reset();
      }
    }

    media.addEventListener('change', sync);
    document.documentElement.addEventListener('pointerleave', reset);
    window.addEventListener('blur', reset);
    window.addEventListener('scroll', reset, { passive: true });
    sync();

    return () => {
      reset();
      media.removeEventListener('change', sync);
      document.removeEventListener('pointermove', track);
      document.documentElement.removeEventListener('pointerleave', reset);
      window.removeEventListener('blur', reset);
      window.removeEventListener('scroll', reset);
    };
  }, []);
}
