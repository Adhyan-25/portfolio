import { visibleCards } from './circuitFrame.js';
import { touchPositionsFor } from './touchPositions.js';

// Cache the last painted values to avoid writing unchanged styles on scroll.
export function createCircuitPainter(section, cards) {
  let introPrevious = -1;
  let firstShift = 0;
  let touchPositions = new Map();
  let desktopRadius = 0;
  const desktopShifts = new Map();
  let visible = new Map();
  let highlighted = [];
  let reelCards = new Map();
  let previousProgress = -1;

  function paint(layout, frame) {
    const { start, centres, touchStage, desktopStage } = layout;
    const { top, intro, shift, from, to, progress } = frame;
    if (intro !== introPrevious) {
      introPrevious = intro;
      section.style.setProperty('--skills-intro', intro);
      section.toggleAttribute('data-skill-brush', intro >= .98);
    }
    if (shift !== firstShift) {
      firstShift = shift;
      section.style.setProperty('--skills-first-shift', shift + 'px');
    }
    const newVisible = visibleCards(cards, frame);
    if (touchStage) {
      const nextPositions = touchPositionsFor(touchStage, cards, newVisible, frame);
      nextPositions.forEach((position, card) => {
        if (touchPositions.get(card) !== position) card.style.setProperty('--skill-touch-y', position + 'px');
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
          card.style.setProperty('--skill-reel-center-shift', delta + 'px');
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
      if (!faces.has(card)) delete card.dataset.skillReel;
    });
    faces.forEach((face, card) => {
      if (reelCards.get(card) !== face) card.dataset.skillReel = face;
    });
    reelCards = faces;
    if (progress !== previousProgress || highlighted[0] !== cards[from] || highlighted[1] !== cards[to]) {
      previousProgress = progress;
      section.style.setProperty('--skills-circuit-progress', progress);
      const nextHighlighted = to < 0 ? [cards[from]] : [cards[from], cards[to]];
      highlighted.forEach((card) => {
        if (!nextHighlighted.includes(card)) card.style.removeProperty('--skill-corner-progress');
      });
      cards[from].style.setProperty('--skill-corner-progress', 1 - progress);
      if (to >= 0) cards[to].style.setProperty('--skill-corner-progress', progress);
      highlighted = nextHighlighted;
    }
  }

  function reset() {
    reelCards.forEach((_, card) => delete card.dataset.skillReel);
    reelCards.clear();
    desktopShifts.forEach((_, card) => card.style.removeProperty('--skill-reel-center-shift'));
    desktopShifts.clear();
    desktopRadius = 0;
    section.style.removeProperty('--skills-reel-radius');
    delete section.dataset.skillTrack;
    section.removeAttribute('data-skill-brush');
    section.style.removeProperty('--skills-circuit-progress');
    highlighted.forEach((card) => card.style.removeProperty('--skill-corner-progress'));
    highlighted = [];
    previousProgress = -1;
    introPrevious = -1;
    firstShift = 0;
    section.style.removeProperty('--skills-first-shift');
    section.style.removeProperty('--skills-intro');
    section.style.removeProperty('--skills-last-top');
    visible.forEach((_, card) => card.style.removeProperty('--skill-card-presence'));
    visible.clear();
    cards.forEach((card) => card.style.removeProperty('--skill-touch-y'));
    touchPositions.clear();
    section.style.removeProperty('--skills-touch-title-top');
    section.style.removeProperty('--skills-touch-title-travel');
    section.style.removeProperty('--skills-entry-x');
    section.style.removeProperty('--skills-entry-y');
    section.style.removeProperty('--skills-entry-rule-x');
  }

  return { paint, reset };
}
