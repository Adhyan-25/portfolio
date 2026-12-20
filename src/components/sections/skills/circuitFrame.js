const clamp = (n) => Math.min(1, Math.max(0, n));

// Each card holds still at both ends of the interval between consecutive centres.
export function circuitFrame(layout, top) {
  const { centres, line, start, anchorLine, firstHold, introDistance, introCatchup, touchStage } = layout;
  const entered = anchorLine - 10 - top;
  const intro = Math.round(clamp(entered / introDistance) * 1000) / 1000;
  const travelled = entered - introDistance;
  // Keep Languages still after the intro, then ease the offset back into native flow.
  const recovery = Math.max(firstHold * 2.2, centres[Math.min(2, centres.length - 1)] - centres[0]);
  const shift = touchStage ? 0 : Math.round(Math.max(0, Math.min(firstHold, travelled))
    * (1 - clamp((travelled - firstHold) / recovery)) * 100) / 100;
  const earlyLead = touchStage ? 0 : Math.max(0, line - (anchorLine - 10 - introDistance) - start - centres[0]);
  const y = touchStage ? travelled - firstHold : line - top - start - shift
    - earlyLead * (1 - clamp((travelled - shift) / introCatchup));
  let next = centres.findIndex((centre) => centre > y);
  if (next < 0) next = centres.length;
  let from = Math.max(0, next - 1);
  let to = next < centres.length && next > 0 ? next : -1;
  let progress = 0;
  const raw = to < 0 ? 0 : (y - centres[from]) / (centres[to] - centres[from]);
  if (to >= 0) {
    progress = Math.round(clamp((raw - .22) / .56) * 1000) / 1000;
    if (progress === 1) {
      from = to;
      to = -1;
      progress = 0;
    } else if (!progress) to = -1;
  }
  return { top, intro, shift, from, to, progress, raw };
}

export function visibleCards(cards, { from, to, progress, raw }) {
  // Show the next card only while its turn is in progress, not during the hold.
  const newVisible = new Map([[cards[from], 1]]);
  if (to >= 0) newVisible.set(cards[to], Math.round(clamp(progress * 2.8) * 1000) / 1000);
  if (to >= 0 && raw > .6) newVisible.set(cards[from], Math.round(clamp((.78 - raw) / .18) * 1000) / 1000);
  return newVisible;
}
