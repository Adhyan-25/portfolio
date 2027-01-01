// A circle with stair-step edges, the way a pixel game opens or closes a scene.
// Returns corner points as [x, y] pairs, snapped to a grid of `cell` pixels.
export function pixelCircle(x, y, radius, cell) {
  const steps = Math.max(0, Math.round(radius / cell));
  if (!steps) return [[x, y], [x, y], [x, y]];
  const quarter = [];
  let previous = 0;
  for (let row = steps; row > 0; row -= 1) {
    const half = Math.round(Math.sqrt(Math.max(0, steps ** 2 - (row - .5) ** 2)));
    if (half === previous) continue;
    quarter.push([previous, row], [half, row]);
    previous = half;
  }
  quarter.push([previous, 0]);
  const turn = (points, sx, sy) => points.map(([px, py]) => [x + px * sx * cell, y + py * sy * cell]);
  return [
    ...turn(quarter, 1, -1),
    ...turn([...quarter].reverse(), 1, 1),
    ...turn(quarter, -1, 1),
    ...turn([...quarter].reverse(), -1, -1),
  ];
}

const list = (points) => points.map(([x, y]) => `${Math.round(x)}px ${Math.round(y)}px`).join(',');

export const irisShape = (...circle) => `polygon(${list(pixelCircle(...circle))})`;

// The same circle as a hole in a full-screen sheet.
export function irisHole(width, height, ...circle) {
  const hole = pixelCircle(...circle);
  const sheet = [[0, 0], [width, 0], [width, height], [0, height], [0, 0]];
  return `polygon(evenodd,${list([...sheet, ...hole, hole[0], [0, 0]])})`;
}

// Enough radius to cover the farthest corner.
export const reach = (width, height, x, y) =>
  Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
