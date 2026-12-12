import { useEffect } from 'react';

const touchStory = '(max-width: 53rem) and (orientation: portrait) and (pointer: coarse) and (prefers-reduced-motion: no-preference)';
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

function dragBudget(section) {
  const header = document.querySelector('.site-header')?.offsetHeight ?? 0;
  if (section.id === 'projects') {
    const runway = section.querySelector('.mobile-notebook__runway');
    const book = runway?.querySelector('.mobile-notebook');
    const track = runway?.querySelector('.mobile-notebook__track');
    if (!book || !track) return 0;
    const pin = parseFloat(getComputedStyle(book).top) || header;
    const bounds = runway.getBoundingClientRect();
    if (bounds.top > pin + 84 || bounds.bottom < pin + book.offsetHeight) return 0;
    const pages = Number(track.style.getPropertyValue('--notebook-pages'));
    return track.offsetHeight / (pages + 0.55) * 0.91;
  }

  const bounds = section.getBoundingClientRect();
  if (bounds.top > header + 42 || bounds.bottom < header + 160) return 0;

  if (section.id === 'skills' && section.dataset.skillTrack === 'touch') {
    const stage = section.querySelector('.skills-circuit');
    return ((stage?.offsetHeight || 0) + header) * 0.63;
  }

  const layout = section.querySelector('.section__layout');
  if (!layout || getComputedStyle(layout).position !== 'sticky') return 0;
  const viewport = layout.offsetHeight + header;
  if (section.id === 'about' && section.querySelector('.about-interest-morph')) return viewport * 0.56;
  if (section.id === 'education' && section.hasAttribute('data-education-reveal')) {
    return clamp(document.documentElement.clientHeight * 0.155, 76, 132);
  }
  return 0;
}

export function useTouchStoryPacing(enabled) {
  useEffect(() => {
    if (!enabled) return undefined;
    const media = window.matchMedia(touchStory);
    const root = document.documentElement;
    const chapters = [...document.querySelectorAll('.home-story :is(#projects, #skills, #about, #education)')];
    let gesture;
    let frame = 0;

    function paint() {
      frame = 0;
      if (gesture?.dragging) window.scrollTo({ top: gesture.target, behavior: 'instant' });
    }

    function finish() {
      if (frame) {
        cancelAnimationFrame(frame);
        paint();
      }
      gesture = undefined;
      root.removeAttribute('data-story-drag');
    }

    function start(event) {
      finish();
      if (event.touches.length !== 1 || (window.visualViewport?.scale ?? 1) > 1.02) return;
      if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]')) return;
      const budget = dragBudget(event.currentTarget);
      if (!budget) return;
      const finger = event.touches[0];
      const y = window.scrollY;
      const bottom = Math.max(0, root.scrollHeight - root.clientHeight);
      gesture = {
        id: finger.identifier, x: finger.clientX, y: finger.clientY,
        target: y, low: Math.max(0, y - budget), high: Math.min(bottom, y + budget),
      };
    }

    function move(event) {
      if (!gesture) return;
      if (event.touches.length !== 1 || !event.cancelable) return finish();
      const finger = event.touches[0];
      if (finger.identifier !== gesture.id) return finish();
      const dy = gesture.y - finger.clientY;
      if (!gesture.dragging) {
        if (Math.abs(dy) + Math.abs(finger.clientX - gesture.x) < 3) return;
        if (Math.abs(dy) < Math.abs(finger.clientX - gesture.x)) return finish();
        gesture.dragging = true;
        root.setAttribute('data-story-drag', '');
      }
      // Follow the finger for one reading beat, without a second inertial fling
      // on release. Small drags and reversing direction stay continuous.
      event.preventDefault();
      gesture.target = clamp(gesture.target + dy * 0.86, gesture.low, gesture.high);
      gesture.y = finger.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    }

    function disconnect() {
      chapters.forEach((chapter) => {
        chapter.removeEventListener('touchstart', start);
        chapter.removeEventListener('touchmove', move);
        chapter.removeEventListener('touchend', finish);
        chapter.removeEventListener('touchcancel', finish);
      });
      finish();
    }

    function sync() {
      disconnect();
      if (!media.matches) return;
      chapters.forEach((chapter) => {
        chapter.addEventListener('touchstart', start, { passive: true });
        chapter.addEventListener('touchmove', move, { passive: false });
        chapter.addEventListener('touchend', finish, { passive: true });
        chapter.addEventListener('touchcancel', finish, { passive: true });
      });
    }

    sync();
    media.addEventListener('change', sync);
    return () => {
      media.removeEventListener('change', sync);
      disconnect();
    };
  }, [enabled]);
}
