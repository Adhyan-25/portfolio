import { visibleCards } from './circuitFrame.js';
import { touchPositionsFor } from './touchPositions.js';

// Cache the last painted values to avoid writing unchanged styles on scroll.
export function createCircuitPainter(section, cards) {
  const heading = section.querySelector('.section__title--symbol');
  let introPrevious = -1;
  let touchPositions = new Map();
  const desktopShifts = new Map();
  let visible = new Map();
  let reelCards = new Map();

  function paint(layout, frame) {
    const { start, centres, touchStage, desktopStage } = layout;
    const { top, intro, from, to, progress } = frame;
    if (intro !== introPrevious) {
      introPrevious = intro;
      heading.style.setProperty('--skills-intro', intro);
      section.toggleAttribute('data-skill-brush', intro >= .98);
    }
    const newVisible = visibleCards(cards, frame);
    let radius;
    if (touchStage) {
      const nextPositions = touchPositionsFor(touchStage, cards, newVisible, frame);
      nextPositions.forEach((position, card) => {
        if (touchPositions.get(card) !== position) card.style.translate = '0 ' + position + 'px';
      });
      touchPositions = nextPositions;
    }
    if (!touchStage && desktopStage) {
      const { middle, end, heights } = desktopStage;
      const activeHeight = Math.max(heights[from], to >= 0 ? heights[to] : 0);
      // Bound both ends so an invisible card cannot cover earlier links after a scroll jump.
      const center = Math.min(Math.max(middle, top + activeHeight / 2), top + end - activeHeight / 2 - 16);
      newVisible.forEach((_, card) => {
        const index = cards.indexOf(card);
        const delta = Math.round((center - (top + start + centres[index])) * 100) / 100;
        if (desktopShifts.get(card) !== delta) {
          desktopShifts.set(card, delta);
          card.style.translate = '0 ' + delta + 'px';
        }
      });
      if (to >= 0) {
        // Both faces travel around the same center; fit their combined height at the crossing.
        radius = Math.round(((heights[from] + heights[to]) / 2 + 14) / (2 * Math.sin(26 * Math.PI / 180)));
      }
    }
    // Apply the opening fade to the visible faces only. The title's progress
    // would otherwise invalidate the styles of every card and label.
    const fade = touchStage ? (intro - .55) * 2.223 : (intro - .12) * 1.42;
    const opacity = Math.min(1, Math.max(0, fade));
    visible.forEach((_, card) => {
      if (!newVisible.has(card)) card.style.removeProperty('opacity');
    });
    newVisible.forEach((alpha, card) => {
      const value = alpha * opacity;
      if (visible.get(card) !== value) card.style.opacity = value;
      newVisible.set(card, value);
    });
    visible = newVisible;
    const faces = new Map();
    if (to >= 0) {
      if (!touchStage || newVisible.has(cards[from])) faces.set(cards[from], 'outgoing');
      if (!touchStage || newVisible.has(cards[to])) faces.set(cards[to], 'incoming');
    }
    reelCards.forEach((_, card) => {
      if (!faces.has(card)) {
        delete card.dataset.skillReel;
        card.style.removeProperty('--skills-circuit-progress');
        card.style.removeProperty('--skill-reel-radius');
      }
    });
    faces.forEach((face, card) => {
      if (reelCards.get(card) !== face) card.dataset.skillReel = face;
      if (radius) card.style.setProperty('--skill-reel-radius', radius + 'px');
      card.style.setProperty('--skills-circuit-progress', progress);
    });
    reelCards = faces;
  }

  function reset() {
    reelCards.forEach((_, card) => delete card.dataset.skillReel);
    reelCards.clear();
    desktopShifts.clear();
    delete section.dataset.skillTrack;
    section.removeAttribute('data-skill-brush');
    introPrevious = -1;
    heading.style.removeProperty('--skills-intro');
    cards.at(-1).style.removeProperty('--skills-last-top');
    visible.forEach((_, card) => card.style.removeProperty('opacity'));
    visible.clear();
    cards.forEach((card) => {
      card.style.removeProperty('translate');
      card.style.removeProperty('--skill-reel-radius');
      card.style.removeProperty('--skills-circuit-progress');
    });
    touchPositions.clear();
    heading.style.removeProperty('--skills-touch-title-top');
    heading.style.removeProperty('--skills-touch-title-travel');
    heading.style.removeProperty('--skills-entry-x');
    heading.style.removeProperty('--skills-entry-y');
    heading.style.removeProperty('--skills-entry-rule-x');
  }

  return { paint, reset };
}
