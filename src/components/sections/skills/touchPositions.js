// When both faces cannot fit, retain only the primary card in the visibility map.
export function touchPositionsFor(touchStage, cards, newVisible, { from, to, progress }) {
  const { height, heights, gap, slot, top, titleHeight, bodyGap } = touchStage;
  const candidate = [...newVisible.keys()];
  const cardHeight = (card) => heights[cards.indexOf(card)];
  const twoHeight = candidate.length === 2 ? cardHeight(candidate[0]) + gap + cardHeight(candidate[1]) : 0;
  if (twoHeight > slot) {
    const primary = cards[to >= 0 && progress >= .5 ? to : from];
    newVisible.clear();
    newVisible.set(primary, to >= 0 ? .7 + .6 * Math.abs(progress - .5) : 1);
  }
  const current = [...newVisible.keys()];
  const stackHeight = current.reduce((sum, card) => sum + cardHeight(card), Math.max(0, current.length - 1) * gap);
  let cardTop = top + titleHeight + bodyGap + Math.round((slot - stackHeight) / 2);
  const nextPositions = new Map();
  current.forEach((card, index) => {
    let position = cardTop;
    if (current.length === 2) {
      const neighbor = current[1 - index];
      // Bring the single centered card into the shared stack gradually.
      position += Math.round((index === 0 ? 1 : -1) * (cardHeight(neighbor) + gap)
        * (1 - newVisible.get(neighbor)) / 2);
    }
    nextPositions.set(card, position);
    cardTop += cardHeight(card) + gap;
  });
  if (current.length === 2) {
    const [outgoing, incoming] = current;
    // Compare the painted bounds of the two faces after perspective, not their full flat height.
    const projectedEdges = (card, amount, direction) => {
      const half = cardHeight(card) / 2;
      const angle = amount * direction * 38 * Math.PI / 180;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const edge = (y) => half + (y * cos - direction * 8 * amount) / (1 - (y * sin - 22 * amount) / 960);
      return [edge(-half), edge(half)];
    };
    const [outStart, outEnd] = projectedEdges(outgoing, progress, 1);
    const [inStart, inEnd] = projectedEdges(incoming, 1 - progress, -1);
    const first = nextPositions.get(outgoing);
    const second = nextPositions.get(incoming);
    const separation = outEnd - inStart + 10;
    const overlap = Math.max(0, first + separation - second);
    const otherShare = newVisible.get(incoming) / (newVisible.get(outgoing) + newVisible.get(incoming));
    const maxSecond = height - inEnd - 8;
    const firstTop = Math.max(top + titleHeight + 8 - outStart,
      Math.min(maxSecond - separation, first - overlap * otherShare));
    const secondTop = Math.min(maxSecond, Math.max(firstTop + separation, second));
    nextPositions.set(outgoing, Math.round(firstTop));
    nextPositions.set(incoming, Math.round(secondTop));
  }
  return nextPositions;
}
