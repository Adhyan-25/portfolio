import { timingCurve } from '../../utils/timingCurve.js';

const bitmaps = new WeakMap();
const radius = 4.5;
const ease = timingCurve(.2, .72, .27, 1);

export function registerBitmap(path, bitmap) {
  bitmaps.set(path, bitmap);
}

// Preserve one SVG path per word, even while moving individual squares.
// Only squares within brush range need a new target.
export function brushOffsets({ points, size, offsetX, offsetY }, point) {
  const offsets = new Map();
  if (!point) return offsets;
  points.forEach(([x, y], index) => {
    const dx = x + offsetX + size / 2 - point.x;
    const dy = y + offsetY + size / 2 - point.y;
    const squared = dx * dx + dy * dy;
    if (squared >= radius * radius) return;
    const distance = Math.sqrt(squared);
    const strength = 2.7 * (1 - distance / radius);
    offsets.set(index, distance < .05 ? [2.1, 0] : [dx / distance * strength, dy / distance * strength]);
  });
  return offsets;
}

export function aimBrush(heading, point, active, now) {
  // Read each word's transform once for all its tiles.
  for (const word of heading.querySelectorAll('[data-pixel-word]')) {
    const matrix = point && word.getScreenCTM();
    const local = matrix && new DOMPoint(point.x, point.y).matrixTransform(matrix.inverse());
    for (const path of word.querySelectorAll('[data-bitmap]')) {
      const bitmap = bitmaps.get(path);
      if (!bitmap) continue;
      const symbol = path.closest('[data-symbol]');
      if (symbol && !symbol.dataset.face && !active.has(path)) continue;
      const target = brushOffsets(bitmap, local);
      const start = active.get(path)?.current ?? new Map();
      if (!target.size && !start.size) continue;
      active.set(path, { bitmap, target, start, current: start, since: now, indices: new Set([...start.keys(), ...target.keys()]) });
    }
  }
}

export function paintBrush(active, now) {
  let moving = false;
  for (const [path, state] of active) {
    const { bitmap, target, start, since, indices } = state;
    const progress = ease((now - since) / 150);
    if (progress === 1 && !target.size) {
      path.setAttribute('d', bitmap.ink);
      active.delete(path);
      continue;
    }
    if (state.current === target) continue;
    const cells = bitmap.cells.slice();
    const current = new Map();
    for (const index of indices) {
      const [sx, sy] = start.get(index) ?? [0, 0];
      const [tx, ty] = target.get(index) ?? [0, 0];
      const dx = sx + (tx - sx) * progress;
      const dy = sy + (ty - sy) * progress;
      const [x, y] = bitmap.points[index];
      current.set(index, [dx, dy]);
      cells[index] = 'M' + (x + dx).toFixed(3) + ' ' + (y + dy).toFixed(3) + bitmap.square;
    }
    path.setAttribute('d', cells.join(''));
    state.current = progress === 1 ? target : current;
    if (progress < 1) moving = true;
  }
  return moving;
}
