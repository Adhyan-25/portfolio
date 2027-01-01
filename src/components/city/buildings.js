// Pixel buildings for the street. One grid square is one art pixel.
// draw(x, y, w, h) paints a block; y counts up from the pavement.
// Layers: wall, shade, roof, trim, ink, gold, win (panes that light up).

const ring = (cx, cy, rx, ry, thick = 1) => {
  const cells = [];
  for (let y = -ry; y <= ry; y += 1) {
    for (let x = -rx; x <= rx; x += 1) {
      const outer = (x / (rx + .35)) ** 2 + (y / (ry + .35)) ** 2;
      const inner = (x / Math.max(.6, rx - thick + .35)) ** 2 + (y / Math.max(.6, ry - thick + .35)) ** 2;
      if (outer <= 1 && inner > 1) cells.push([cx + x, cy + y, 1, 1]);
    }
  }
  return cells;
};
const windows = (x, y, columns, rows, dx, dy, w = 2, h = 3) => Array.from({ length: columns * rows }, (_, i) =>
  [x + (i % columns) * dx, y + Math.floor(i / columns) * dy, w, h]);

const designs = {
  // Stairs going up, with a flag and an arrow at the top: level up.
  'level-up': { width: 38, blocks: [
    ['wall', [[1, 0, 9, 14], [10, 0, 9, 24], [19, 0, 9, 34], [28, 0, 9, 44]]],
    ['shade', [[8, 0, 2, 14], [17, 0, 2, 24], [26, 0, 2, 34], [35, 0, 2, 44]]],
    ['roof', [[0, 14, 11, 2], [9, 24, 11, 2], [18, 34, 11, 2], [27, 44, 11, 2]]],
    ['ink', [[32, 46, 1, 14], [13, 0, 4, 7]]],
    ['gold', [[33, 54, 5, 6], [4, 24, 3, 7], [2, 27, 7, 2], [3, 29, 5, 2], [4, 31, 3, 1]]],
    ['win', [[3, 5, 4, 5], ...windows(12, 11, 2, 2, 3, 6), ...windows(21, 7, 2, 4, 3, 6), ...windows(30, 6, 2, 6, 3, 6)]],
  ] },
  // Rising bars: a budget chart you can live in.
  divagram: { width: 32, blocks: [
    ['wall', [[1, 0, 9, 22], [11, 0, 9, 35], [21, 0, 10, 49]]],
    ['shade', [[8, 0, 2, 22], [18, 0, 2, 35], [29, 0, 2, 49]]],
    ['roof', [[0, 22, 11, 2], [10, 35, 11, 2], [20, 49, 12, 2]]],
    ['gold', [[24, 53, 4, 6], [23, 54, 6, 4]]],
    ['ink', [[25, 55, 2, 2], [25, 51, 2, 2], [4, 0, 3, 5]]],
    ['win', [...windows(3, 9, 2, 2, 3, 6), ...windows(13, 6, 2, 5, 3, 6), ...windows(23, 5, 2, 7, 3, 6)]],
  ] },
  // A watchtower with an eye.
  'upi-fraud-mern': { width: 24, blocks: [
    ['wall', [[6, 0, 12, 40], [3, 40, 18, 13]]],
    ['shade', [[15, 0, 3, 40], [18, 40, 3, 13], [6, 38, 12, 2]]],
    ['roof', [[1, 53, 22, 2], [4, 55, 16, 2], [8, 57, 8, 2], [11, 59, 2, 4]]],
    ['trim', [[6, 44, 12, 5], [8, 43, 8, 7]]],
    ['ink', [[10, 44, 4, 5], [10, 0, 4, 7]]],
    ['win', [[11, 45, 2, 3], ...windows(9, 13, 2, 4, 4, 6)]],
  ] },
  // An observatory with its telescope out.
  'smart-search-engine': { width: 36, blocks: [
    ['wall', [[3, 0, 28, 20], [6, 20, 22, 3]]],
    ['shade', [[26, 0, 5, 20], [25, 20, 3, 3]]],
    ['roof', [[2, 19, 30, 2], [6, 23, 22, 4], [7, 27, 20, 3], [9, 30, 16, 3], [12, 33, 10, 2]]],
    ['trim', [[19, 24, 4, 10], [20, 31, 4, 3], [23, 33, 4, 3], [26, 35, 4, 3], [29, 37, 4, 3]]],
    ['ink', [[32, 39, 3, 3], [14, 0, 5, 9]]],
    ['win', [[15, 2, 3, 6], ...windows(6, 8, 2, 1, 4, 6, 2, 5), ...windows(22, 8, 1, 1, 4, 6, 2, 5)]],
  ] },
  // A studio with an antenna that listens.
  halodive: { width: 34, blocks: [
    ['wall', [[2, 0, 26, 32]]],
    ['shade', [[23, 0, 5, 32]]],
    ['roof', [[1, 32, 28, 2], [5, 34, 9, 4]]],
    ['ink', [[19, 34, 2, 19], [17, 34, 6, 1], [18, 53, 4, 3], [12, 0, 5, 8]]],
    ['gold', [[24, 52, 1, 5], [27, 50, 1, 9], [30, 48, 1, 13], [15, 52, 1, 5], [12, 50, 1, 9]]],
    ['trim', [[4, 24, 17, 5]]],
    ['win', [[6, 26, 1, 1], [8, 25, 1, 3], [10, 24, 1, 5], [12, 25, 1, 3], [14, 24, 1, 5], [16, 25, 1, 3], [18, 26, 1, 1], ...windows(4, 12, 5, 1, 4, 6, 2, 6)]],
  ] },
  // A domed hall under a ring of light.
  halo: { width: 40, blocks: [
    ['wall', [[3, 0, 34, 6], [7, 6, 26, 16], [10, 26, 20, 4], [12, 30, 16, 4], [15, 34, 10, 2]]],
    ['shade', [[33, 0, 4, 6], [11, 6, 2, 16], [17, 6, 2, 16], [23, 6, 2, 16], [29, 6, 4, 16], [26, 26, 4, 4], [25, 30, 3, 4]]],
    ['roof', [[5, 22, 30, 4], [1, 0, 38, 2]]],
    ['gold', ring(20, 45, 14, 4, 2)],
    ['win', [[14, 8, 2, 10], [20, 8, 2, 10], [26, 8, 2, 10]]],
  ] },
  // A keep, with the knight on watch.
  apiguard: { width: 44, blocks: [
    ['wall', [[8, 0, 28, 25], [1, 0, 10, 36], [33, 0, 10, 36]]],
    ['shade', [[8, 0, 3, 36], [40, 0, 3, 36], [11, 21, 22, 2]]],
    ['wall', [[1, 36, 2, 3], [5, 36, 2, 3], [9, 36, 2, 3], [33, 36, 2, 3], [37, 36, 2, 3], [41, 36, 2, 3], [12, 25, 3, 3], [18, 25, 3, 3], [24, 25, 3, 3], [30, 25, 3, 3]]],
    ['ink', [[16, 0, 12, 12], [18, 12, 8, 2], [20, 14, 4, 1],
      [19, 28, 2, 3], [23, 28, 2, 3], [19, 31, 6, 6], [20, 37, 4, 5], [28, 28, 1, 13], [26, 37, 5, 1]]],
    ['roof', [[14, 28, 4, 2], [15, 30, 4, 4], [16, 34, 3, 3]]],
    ['trim', [[17, 0, 1, 11], [21, 0, 1, 13], [25, 0, 1, 12], [21, 39, 3, 1]]],
    ['gold', [[28, 41, 1, 2], [5, 39, 1, 8], [37, 39, 1, 8]]],
    ['roof', [[6, 43, 5, 4], [38, 43, 5, 4]]],
    ['win', [[5, 12, 2, 5], [5, 24, 2, 5], [37, 12, 2, 5], [37, 24, 2, 5]]],
  ] },
  // A market stall with a striped awning.
  magicmarket: { width: 38, blocks: [
    ['wall', [[2, 0, 34, 24]]],
    ['shade', [[31, 0, 5, 24]]],
    ['ink', [[5, 3, 28, 11]]],
    ['win', [[6, 4, 26, 9]]],
    ['trim', [[0, 14, 38, 7]]],
    ['roof', [[0, 13, 4, 8], [8, 13, 4, 8], [16, 13, 5, 8], [25, 13, 4, 8], [33, 13, 5, 8], [6, 24, 26, 2], [7, 34, 24, 2]]],
    ['gold', [[8, 26, 22, 8], [8, 4, 4, 3], [22, 4, 4, 3]]],
    ['ink', [[11, 29, 2, 2], [15, 29, 2, 2], [19, 29, 2, 2], [23, 29, 4, 2]]],
    ['roof', [[14, 4, 5, 4]]],
  ] },
  // A library: columns, and a book on the roof.
  guidehub: { width: 40, blocks: [
    ['wall', [[4, 4, 32, 20], [6, 28, 28, 3], [11, 31, 18, 3], [16, 34, 8, 2]]],
    ['shade', [[8, 4, 2, 20], [15, 4, 2, 20], [23, 4, 2, 20], [30, 4, 2, 20]]],
    ['roof', [[2, 24, 36, 4], [2, 2, 36, 2], [0, 0, 40, 2]]],
    ['trim', [[9, 39, 10, 9], [21, 39, 10, 9]]],
    ['ink', [[19, 38, 2, 10], [8, 37, 24, 2], [11, 45, 6, 1], [11, 43, 6, 1], [23, 45, 6, 1], [23, 41, 6, 1]]],
    ['gold', [[23, 43, 6, 1], [11, 41, 6, 1]]],
    ['win', [[11, 9, 3, 9], [18, 5, 4, 13], [26, 9, 3, 9]]],
  ] },
  // A toll gate that lets requests through at a steady rate.
  apilimiter: { width: 42, blocks: [
    ['wall', [[2, 0, 13, 25]]],
    ['shade', [[12, 0, 3, 25]]],
    ['roof', [[0, 25, 17, 3], [3, 28, 11, 2]]],
    ['ink', [[17, 0, 4, 13], [38, 0, 2, 12], [18, 13, 2, 10], [16, 23, 6, 13]]],
    ['trim', [[21, 10, 18, 3]]],
    ['roof', [[23, 10, 3, 3], [29, 10, 3, 3], [35, 10, 3, 3], [18, 32, 2, 2]]],
    ['gold', [[18, 28, 2, 2]]],
    ['win', [[18, 24, 2, 2], [4, 12, 7, 7], [5, 2, 4, 1]]],
  ] },
};

// Any project added later still gets an address on the street.
const plain = { width: 26, blocks: [
  ['wall', [[2, 0, 22, 34]]], ['shade', [[20, 0, 4, 34]]], ['roof', [[1, 34, 24, 2]]],
  ['ink', [[10, 0, 5, 7]]], ['win', windows(5, 11, 3, 3, 5, 7)],
] };

export const STREET_HEIGHT = 64;

const toPath = (blocks) => blocks.map(([x, y, w, h]) => `M${x} ${STREET_HEIGHT - y - h}h${w}v${h}h-${w}z`).join('');

const cache = new Map();
export function building(slug) {
  if (!cache.has(slug)) {
    const { width, blocks } = designs[slug] ?? plain;
    const height = Math.max(...blocks.flatMap(([, cells]) => cells.map(([, y, , h]) => y + h)));
    cache.set(slug, { width, height, custom: slug in designs, layers: blocks.map(([layer, cells]) => ({ layer, d: toPath(cells) })) });
  }
  return cache.get(slug);
}

// Far skyline: flat towers with a fixed, repeatable rhythm.
export function skyline(width, height, seed) {
  let x = 0;
  let index = seed;
  let d = '';
  while (x < width) {
    const noise = Math.abs(Math.sin(index * 12.9898) * 43758.5453) % 1;
    const w = 7 + Math.floor(noise * 11);
    const h = Math.floor(height * (.35 + ((noise * 7.31) % 1) * .6));
    d += `M${x} ${height - h}h${w}v${h}h-${w}z`;
    if (index % 3 === 0) d += `M${x + 2} ${height - h - 3}h${Math.max(2, w - 5)}v3h-${Math.max(2, w - 5)}z`;
    if (index % 4 === 1) d += `M${x + Math.floor(w / 2)} ${height - h - 6}h1v6h-1z`;
    x += w + (index % 5 === 0 ? 3 : 0);
    index += 1;
  }
  return d;
}

const ringPath = (keep) => ring(24, 16, 23, 6, 2).filter(([, y]) => keep(y)).map(([x, y]) => `M${x} ${y}h1v1h-1z`).join('');

export const haloSun = {
  disc: (() => {
    let d = '';
    for (let y = -13; y <= 13; y += 1) {
      const half = Math.floor(Math.sqrt(13.4 ** 2 - y * y));
      d += `M${24 - half} ${16 + y}h${half * 2 + 1}v1h-${half * 2 + 1}z`;
    }
    return d;
  })(),
  back: ringPath((y) => y < 16),
  front: ringPath((y) => y >= 16),
};

export const cloudPath = 'M6 5h22v2h-22zM2 7h34v2h-34zM0 9h40v2h-40zM10 2h12v3h-12zM13 0h6v2h-6z';

export const knightPath = {
  body: 'M4 1h4v1h-4zM3 2h6v4h-6zM3 6h7v5h-7zM3 11h2v4h-2zM7 11h2v4h-2z',
  cape: 'M0 7h3v5h-3zM1 6h2v1h-2z',
  shine: 'M6 3h3v1h-3z',
  sword: 'M12 1h1v10h-1zM11 9h3v1h-3z',
};
