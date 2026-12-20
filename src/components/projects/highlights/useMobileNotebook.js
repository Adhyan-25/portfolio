import { useLayoutEffect, useRef } from 'react';

export function useMobileNotebook() {
  const runway = useRef(null);
  const stage = useRef(null);
  const track = useRef(null);

  useLayoutEffect(() => {
    const book = stage.current;
    const rail = track.current;
    let frame = 0;
    let layout;
    const spread = book.querySelector('.mobile-notebook__page');
    const faces = [...spread.children];
    const shadows = faces.map(face => face.querySelector('.mobile-notebook__shadow'));
    const last = faces.length - 1;
    let active = 0;
    let front = 0;
    let back = -1;
    let previousOffset = -1;

    function measure() {
      const height = book.offsetHeight + 'px';
      if (book.style.getPropertyValue('--notebook-box-height') !== height) {
        book.style.setProperty('--notebook-box-height', height);
      }
      const top = parseFloat(getComputedStyle(book).top) || 0;
      const scrollTop = window.scrollY;
      const stickyStart = runway.current.getBoundingClientRect().top + scrollTop - top;
      const section = book.closest('#projects');
      const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const sectionStart = section.getBoundingClientRect().top + scrollTop - scrollPadding;
      // A Work jump must show the unturned cover even when the book is already centered.
      return {
        origin: Math.max(stickyStart, sectionStart),
        step: rail.offsetHeight / (last + 0.55),
      };
    }

    function paint() {
      frame = 0;
      const { origin, step } = (layout ??= measure());
      if (!step) return;
      const offset = Math.max(0, Math.min(last, (window.scrollY - origin) / step));
      if (offset === previousOffset) return;
      previousOffset = offset;
      const index = Math.floor(offset);
      const phase = index === last ? 0 : Math.min(1, Math.max(0, (offset - index - 0.22) / 0.46));
      const nextFront = phase === 1 ? index + 1 : index;
      const nextBack = phase > 0 && phase < 1 ? index + 1 : -1;
      const page = phase >= 0.57 ? index + 1 : index;
      if (active !== page) {
        faces[active].setAttribute('inert', '');
        faces[page].removeAttribute('inert');
        spread.dataset.page = page ? 'project' : 'cover';
        if (page) spread.dataset.project = faces[page].dataset.project;
        else delete spread.dataset.project;
        active = page;
      }
      if (front !== nextFront || back !== nextBack) {
        faces[front].style.removeProperty('transform');
        faces[front].dataset.face = 'hidden';
        if (back >= 0) {
          faces[back].dataset.face = 'hidden';
          shadows[back].style.removeProperty('opacity');
        }
        front = nextFront;
        back = nextBack;
        faces[front].dataset.face = back < 0 ? 'rest' : 'turning';
        if (back >= 0) faces[back].dataset.face = 'underneath';
      }
      // Touch only the turning sheet and its shadow, never the whole book.
      if (back >= 0) {
        faces[front].style.transform = 'rotateY(' + (-178 * phase).toFixed(2) + 'deg)';
        shadows[back].style.opacity = (Math.sin(phase * Math.PI) * 0.24).toFixed(3);
      }
    }

    function queue() {
      if (layout && previousOffset === last && window.scrollY >= layout.origin + last * layout.step) return;
      if (!frame) frame = window.requestAnimationFrame(paint);
    }
    function invalidate() {
      layout = undefined;
      queue();
    }

    paint();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', invalidate, { passive: true });
    window.addEventListener('pageshow', invalidate);
    const observer = 'ResizeObserver' in window ? new ResizeObserver(invalidate) : null;
    [book, rail, runway.current.closest('.home-story'), document.querySelector('.site-header')]
      .filter(Boolean).forEach((element) => observer?.observe(element));
    return () => {
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', invalidate);
      window.removeEventListener('pageshow', invalidate);
      observer?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return { runway, stage, track };
}
