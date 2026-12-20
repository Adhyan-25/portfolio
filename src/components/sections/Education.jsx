import { useLayoutEffect, useRef } from 'react';
import { profile } from '../../data/profile.js';
import Section from './Section.jsx';

const motionQuery = '(prefers-reduced-motion: no-preference)';
const touchPaceQuery = '(max-width: 53rem) and (pointer: coarse)';
const journeyPace = 1.56;
const clamp = (value) => Math.min(1, Math.max(0, value));

function useEducationTrace(list) {
  const directEntry = useRef(['#journey', '#education'].includes(window.location.hash)
    && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward');
  useLayoutEffect(() => {
    const timeline = list.current;
    const section = timeline?.closest('#education');
    const reader = timeline?.closest('.section__layout');
    const opening = reader?.querySelector('.section-title-text');
    const heading = opening?.closest('.section__title--symbol');
    if (!section || !reader || !heading || !window.IntersectionObserver || !window.ResizeObserver
        || !window.CSS?.supports('animation-timeline: view()')) return undefined;

    const motion = window.matchMedia(motionQuery);
    const steps = [...timeline.children];
    if (steps.length < 2) return undefined;
    const openingPending = 'data-education-opening-pending';
    const fixedOpening = 'data-education-opening-fixed';
    const openingInput = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    const settleOpening = () => {
      section.removeAttribute(openingPending);
      section.removeAttribute(fixedOpening);
      openingInput.forEach((name) => window.removeEventListener(name, settleOpening));
    };
    if (directEntry.current && motion.matches) {
      section.setAttribute(openingPending, '');
      section.setAttribute(fixedOpening, '');
      openingInput.forEach((name) => window.addEventListener(name, settleOpening, { passive: true }));
    }
    const last = steps.length - 1;
    const root = document.documentElement;
    let frame = 0;
    let active = false;
    let geometry;
    let lastScroll = -1;

    const measure = () => {
      // Near the footer there may be less scrolling left than the trace is tall.
      // Preserve the dot-to-dot proportions while fitting the whole path before the end.
      const inset = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
      const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
      const anchor = section.getBoundingClientRect().top + window.scrollY - inset - margin;
      const visibleHeight = root.clientHeight;
      const max = root.scrollHeight - visibleHeight;
      const fixed = section.hasAttribute(fixedOpening);
      if (fixed) section.removeAttribute(fixedOpening);
      const readerSize = reader.offsetHeight;
      const readerBounds = reader.getBoundingClientRect();
      const openingBounds = opening.getBoundingClientRect();
      // Layout reads include the previous offset if the viewport resized mid-story.
      const [shiftX = 0, shiftY = 0] = getComputedStyle(opening).translate.split(' ').map((value) => parseFloat(value) || 0);
      const openingWidth = fixed ? opening.offsetWidth : 0;
      const header = document.querySelector('.site-header')?.offsetHeight ?? 0;
      const stickyTop = Math.max(header + 10.4, (visibleHeight + header - readerSize) / 2);
      const bottomPadding = parseFloat(getComputedStyle(section).paddingBottom) || 0;
      const release = anchor + inset + margin + section.offsetHeight - bottomPadding - readerSize - stickyTop;
      const dwell = Math.min(200, visibleHeight * .24);
      const offsets = steps.map((step) => step.getBoundingClientRect().top);
      // Finish reading all step offsets before changing sticky layout or type.
      reader.style.setProperty('--education-reader-size', readerSize + 'px');
      opening.style.setProperty('--education-title-x', (readerBounds.left + readerBounds.width / 2 - openingBounds.left - openingBounds.width / 2 + shiftX) + 'px');
      opening.style.setProperty('--education-title-y', (readerBounds.top + readerBounds.height / 2 - openingBounds.top - openingBounds.height / 2 + shiftY) + 'px');
      if (fixed) {
        opening.style.setProperty('--education-opening-x', (readerBounds.left + readerBounds.width / 2) + 'px');
        opening.style.setProperty('--education-opening-width', openingWidth + 'px');
        section.setAttribute(fixedOpening, '');
      }
      const length = offsets[last] - offsets[0];
      const touchPace = window.matchMedia(touchPaceQuery).matches;
      const duration = (touchPace ? 134 + length * 2.62 : 124 + length * 2.16) * journeyPace;
      const end = Math.min(max - 1, release - dwell, anchor + duration);
      const available = end - anchor;
      if (available < 96 || length <= 0) {
        geometry = undefined;
        delete section.dataset.educationReveal;
        return;
      }
      const lead = Math.min(126 * journeyPace, available * .39);
      const start = anchor + lead;
      const fade = Math.min((touchPace ? 20 : 16) * journeyPace, (end - start) / 5);
      geometry = { anchor, margin, lead, start, fade, end, nodes: offsets.map((offset) =>
        start + (offset - offsets[0]) / length * (end - start - fade)) };
      lastScroll = -1;
    };
    const update = () => {
      frame = 0;
      if (!active || !geometry || window.scrollY === lastScroll) return;
      const position = window.scrollY;
      lastScroll = position;
      const { anchor, lead, nodes, fade, end } = geometry;
      // Transformed content elsewhere can move the document's scroll end by a few pixels.
      const atBottom = position >= end - 24 && position >= root.scrollHeight - root.clientHeight - 2;
      const y = atBottom ? Math.max(position, end) : position;
      const title = clamp((y - anchor - lead * .12) / (lead * .47));
      const symbol = clamp((y - anchor - lead * .38) / (lead * .42));
      heading.style.setProperty('--education-title-out', title);
      heading.style.setProperty('--education-symbol-in', symbol);
      section.toggleAttribute('data-education-cap-ready', symbol === 1);
      steps.forEach((step, index) => {
        const node = nodes[index];
        const reached = y >= node;
        step.style.setProperty('--education-node', reached ? 1 : 0);
        step.toggleAttribute('data-education-current', reached && (index === last || y < nodes[index + 1]));
        step.style.setProperty('--education-entry', clamp((y - node) / fade));
        if (index < last) {
          step.style.setProperty('--education-thread', clamp((y - node) / (nodes[index + 1] - node)));
        }
      });
      if (section.dataset.educationReveal !== 'true') section.dataset.educationReveal = 'true';
      if (section.hasAttribute(openingPending) && Math.abs(anchor + geometry.margin - position) < 3) {
        section.removeAttribute(openingPending);
      }
    };
    const scroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const resize = () => { measure(); scroll(); };
    const resizeObserver = new ResizeObserver(resize);
    const setActive = (enabled) => {
      if (active === enabled) return;
      active = enabled;
      if (active) {
        measure();
        update();
        window.addEventListener('scroll', scroll, { passive: true });
        resizeObserver.observe(document.body);
        resizeObserver.observe(timeline);
      } else {
        window.removeEventListener('scroll', scroll);
        resizeObserver.disconnect();
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };
    let nearby = false;
    const intersection = new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      setActive(nearby && motion.matches);
    }, { rootMargin: '25% 0px' });
    const syncMotion = () => {
      setActive(nearby && motion.matches);
      if (!motion.matches) { delete section.dataset.educationReveal; settleOpening(); }
    };
    // A deep link can paint before IntersectionObserver delivers its first entry.
    // Measure its opening title before that paint; normal scrolling uses the observer.
    if (motion.matches && directEntry.current) setActive(true);
    intersection.observe(section);
    motion.addEventListener('change', syncMotion);
    return () => {
      intersection.disconnect();
      settleOpening();
      motion.removeEventListener('change', syncMotion);
      setActive(false);
      delete section.dataset.educationReveal;
      section.removeAttribute('data-education-cap-ready');
    };
  }, [list]);
}

export default function Education() {
  const timeline = useRef(null);
  useEducationTrace(timeline);

  return (
    <Section id="education" title="My Journey" tone="alt" story storySymbol="education">
      <ol ref={timeline} className="story-stack education-timeline" role="list" aria-label="Journey milestones, most recent first">
        {profile.journey.map(({ id, kind, title, organization, detail }) => {
          return (
            <li key={id} className="education-timeline__step" data-kind={kind}>
              <article className="education-timeline__entry">
                <div className="story-card__heading">
                  <h3>{title}</h3>
                </div>
                <div className="story-card__school">
                  <p>{organization}</p>
                  {detail && <p className="dim">{detail}</p>}
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
