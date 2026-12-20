import { useLayoutEffect, useRef, useState } from 'react';
import { measureCircuit } from './measureCircuit.js';
import { circuitFrame } from './circuitFrame.js';
import { createCircuitPainter } from './paintCircuit.js';

const circuitMedia = '(min-width: 61rem) and (min-height: 40rem) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
const circuitTouchMedia = '(max-width: 42rem) and (min-height: 36rem) and (pointer: coarse) and (prefers-reduced-motion: no-preference)';
const firstPair = { from: 'languages', to: null };

export function useSkillsCircuit() {
  const symbol = useRef(null);
  const screen = useRef(null);
  const committed = useRef(firstPair);
  const sample = useRef({ pair: firstPair, progress: 0 });
  const [pair, setPair] = useState(firstPair);

  useLayoutEffect(() => {
    committed.current = pair;
    const displacement = sample.current.pair === pair ? sample.current.progress : (pair.progress ?? 0);
    screen.current?.style.setProperty('--skills-glyph-progress', displacement);
  }, [pair]);

  useLayoutEffect(() => {
    const section = symbol.current?.closest('#skills');
    if (!section || !window.CSS?.supports('opacity: clamp(0, .5, 1)') || !window.IntersectionObserver) return undefined;
    const list = section.querySelector('.skills-circuit');
    const cards = [...(list?.children ?? [])];
    const home = section.closest('.home-story');
    const header = home?.ownerDocument.querySelector('.site-header');
    if (!cards.length) return undefined;
    const media = window.matchMedia(circuitMedia + ', ' + circuitTouchMedia);
    const touch = window.matchMedia(circuitTouchMedia);
    let active = false;
    let frame = 0;
    let previous = firstPair;
    const painter = createCircuitPainter(section, cards);
    let layout;
    let sectionTop;

    function measure() {
      sectionTop = section.getBoundingClientRect().top + window.scrollY;
      layout = measureCircuit({ section, list, cards, header, touch: touch.matches });
    }

    function update() {
      frame = 0;
      if (!active) return;
      const state = circuitFrame(layout, sectionTop - window.scrollY);
      painter.paint(layout, state);
      const { from, to, progress } = state;

      // React only needs to render when the pair changes. Animate within it via CSS.
      const fromId = cards[from].dataset.skillGroup;
      const toId = to < 0 ? null : cards[to].dataset.skillGroup;
      if (previous.from !== fromId || previous.to !== toId) {
        previous = { from: fromId, to: toId, progress };
        sample.current = { pair: previous, progress };
        setPair(previous);
      } else if (sample.current.progress !== progress || sample.current.pair !== previous) {
        sample.current = { pair: previous, progress };
        if (committed.current === previous) screen.current?.style.setProperty('--skills-glyph-progress', progress);
      }
    }

    const request = () => {
      if (active && !frame) frame = window.requestAnimationFrame(update);
    };
    const resize = () => {
      if (!active) return;
      measure();
      request();
    };
    const sectionResize = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
    const stop = () => {
      active = false;
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', resize);
      sectionResize?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
    };
    const startTracking = () => {
      if (active) return;
      active = true;
      measure();
      update();
      window.addEventListener('scroll', request, { passive: true });
      // The touch runway uses the small viewport height. Toolbar-only resizes
      // don't move its cards, and the observer catches actual size changes.
      if (!touch.matches || !sectionResize) window.addEventListener('resize', resize, { passive: true });
      sectionResize?.observe(section);
      if (home) sectionResize?.observe(home);
      if (header) sectionResize?.observe(header);
      if (touch.matches) cards.forEach((card) => sectionResize?.observe(card));
    };
    const proximity = new IntersectionObserver(([entry]) => {
      if (!media.matches || !entry.isIntersecting) {
        stop();
        return;
      }
      startTracking();
    }, { rootMargin: '160px 0px' });
    // Mobile snap and restored anchors can move the stage before its intersection
    // callback. Initialize immediately when the section start is already in view.
    const initializeAtEntrance = () => {
      if (active || !media.matches) return;
      const top = section.getBoundingClientRect().top;
      if (top >= -160 && top <= window.innerHeight + 160) startTracking();
    };
    const initializeAtAnchor = () => {
      if (document.documentElement.hasAttribute('data-story-anchor')) initializeAtEntrance();
    };
    const sync = () => {
      stop();
      proximity.disconnect();
      painter.reset();
      if (media.matches) {
        section.dataset.skillTrack = touch.matches ? 'touch' : '';
        proximity.observe(section);
        initializeAtEntrance();
      }
    };
    sync();
    window.addEventListener('scroll', initializeAtAnchor, { passive: true });
    media.addEventListener('change', sync);
    return () => {
      window.removeEventListener('scroll', initializeAtAnchor);
      media.removeEventListener('change', sync);
      painter.reset();
      proximity.disconnect();
      stop();
    };
  }, []);

  return { symbol, screen, pair };
}
