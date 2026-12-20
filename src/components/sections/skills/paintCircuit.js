import { visibleCards } from './circuitFrame.js';
import { touchPositionsFor } from './touchPositions.js';

// Cache the last painted values to avoid writing unchanged styles on scroll.
export function createCircuitPainter(section, cards) {
  let introPrevious = -1;
  let touchPositions = new Map();
  let desktopRadius = 0;
  const desktopShifts = new Map();
  let visible = new Map();
  let reelCards = new Map();

  function paint(layout, frame) {
    const { start, centres, touchStage, desktopStage } = layout;
    const { top, intro, from, to, progress } = frame;
    if (intro !== introPrevious) {
      introPrevious = intro;
      section.style.setProperty('--skills-intro', intro);
      section.toggleAttribute('data-skill-brush', intro >= .98);
    }
    const newVisible = visibleCards(cards, frame);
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
        const radius = Math.round(((heights[from] + heights[to]) / 2 + 14) / (2 * Math.sin(26 * Math.PI / 180)));
        if (radius !== desktopRadius) {
          desktopRadius = radius;
          section.style.setProperty('--skills-reel-radius', radius + 'px');
        }
      }
    }
    visible.forEach((_, card) => {
      if (!newVisible.has(card)) card.style.removeProperty('--skill-card-presence');
    });
    newVisible.forEach((alpha, card) => {
      if (visible.get(card) !== alpha) card.style.setProperty('--skill-card-presence', alpha);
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
      }
    });
    faces.forEach((face, card) => {
      if (reelCards.get(card) !== face) card.dataset.skillReel = face;
      card.style.setProperty('--skills-circuit-progress', progress);
    });
    reelCards = faces;
  }

  function reset() {
    reelCards.forEach((_, card) => delete card.dataset.skillReel);
    reelCards.clear();
    desktopShifts.clear();
    desktopRadius = 0;
    section.style.removeProperty('--skills-reel-radius');
    delete section.dataset.skillTrack;
    section.removeAttribute('data-skill-brush');
    introPrevious = -1;
    section.style.removeProperty('--skills-intro');
    section.style.removeProperty('--skills-last-top');
    visible.forEach((_, card) => card.style.removeProperty('--skill-card-presence'));
    visible.clear();
    cards.forEach((card) => {
      card.style.removeProperty('translate');
      card.style.removeProperty('--skills-circuit-progress');
    });
    touchPositions.clear();
    section.style.removeProperty('--skills-touch-title-top');
    section.style.removeProperty('--skills-touch-title-travel');
    section.style.removeProperty('--skills-entry-x');
    section.style.removeProperty('--skills-entry-y');
    section.style.removeProperty('--skills-entry-rule-x');
  }

  return { paint, reset };
}
