import { useEffect } from 'react';

const cards = '[data-card]';
const headings = 'main h1';

export function useCursorMotion() {
  useEffect(() => {
    const media = window.matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)');
    let card;
    let heading;
    let pointer;
    let frame = 0;
    const light = Object.assign(document.createElement('span'), { className: 'sword-cursor-light', hidden: true });
    light.setAttribute('aria-hidden', 'true');
    const editor = 'textarea, input:not([type]), input:is([type="text"], [type="email"], [type="search"], [type="password"], [type="tel"], [type="url"], [type="number"]), [contenteditable]:not([contenteditable="false"])';

    function moveSpot(previous, next, kind, rect) {
      if (previous !== next) {
        previous?.removeAttribute(kind);
        next?.setAttribute(kind, '');
      }
      if (!next) return;
      next.style.setProperty('--spot-x', `${pointer.clientX - rect.left}px`);
      next.style.setProperty('--spot-y', `${pointer.clientY - rect.top}px`);
      // -0.5 to 0.5 from the centre, for the tilt in effects.css.
      next.style.setProperty('--tilt-x', ((pointer.clientX - rect.left) / rect.width - 0.5).toFixed(3));
      next.style.setProperty('--tilt-y', ((pointer.clientY - rect.top) / rect.height - 0.5).toFixed(3));
    }

    function update() {
      frame = 0;
      const nextCard = pointer.target.closest(cards);
      const nextHeading = pointer.target.closest(headings);
      const cardRect = nextCard?.getBoundingClientRect();
      const rect = nextHeading?.getBoundingClientRect();
      const insideHeading = rect && pointer.clientX >= rect.left && pointer.clientX <= rect.right
        && pointer.clientY >= rect.top && pointer.clientY <= rect.bottom;
      light.hidden = Boolean(pointer.target.closest(editor) || pointer.target.closest('iframe'));
      light.style.transform = `translate3d(${pointer.clientX}px, ${pointer.clientY}px, 0)`;
      moveSpot(card, nextCard, 'data-cursor-card', cardRect);
      moveSpot(heading, insideHeading ? nextHeading : null, 'data-cursor-heading', rect);
      card = nextCard;
      heading = insideHeading ? nextHeading : null;
    }

    function track(event) {
      if (event.pointerType !== 'mouse' || !(event.target instanceof Element)) { reset(); return; }
      pointer = event;
      if (!frame) frame = requestAnimationFrame(update);
    }

    function reset() {
      if (!pointer) return;
      pointer = null;
      cancelAnimationFrame(frame);
      frame = 0;
      card?.removeAttribute('data-cursor-card');
      heading?.removeAttribute('data-cursor-heading');
      card = heading = null;
      light.hidden = true;
    }

    function sync() {
      if (media.matches) {
        document.body.append(light);
        document.addEventListener('pointermove', track, { passive: true });
      }
      else {
        document.removeEventListener('pointermove', track);
        reset();
        light.remove();
      }
    }

    media.addEventListener('change', sync);
    document.documentElement.addEventListener('pointerleave', reset);
    window.addEventListener('blur', reset);
    window.addEventListener('scroll', reset, { passive: true });
    sync();

    return () => {
      reset();
      light.remove();
      media.removeEventListener('change', sync);
      document.removeEventListener('pointermove', track);
      document.documentElement.removeEventListener('pointerleave', reset);
      window.removeEventListener('blur', reset);
      window.removeEventListener('scroll', reset);
    };
  }, []);
}
