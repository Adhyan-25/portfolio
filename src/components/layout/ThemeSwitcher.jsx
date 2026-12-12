const moon = [
  '.......##..', '.....####..', '....###....', '...###.....',
  '..##.......', '.###.......', '..##.......', '...###.....',
  '....###....', '.....####..', '.......##..',
];
const sun = [
  '.....#.....', '..#.....#..', '.....#.....', '....###....',
  '...#####...', '#..#####..#', '...#####...', '....###....',
  '.....#.....', '..#.....#..', '.....#.....',
];

const coordinates = (mask) => mask.flatMap((row, y) =>
  [...row].flatMap((pixel, x) => pixel === '#' ? [[x, y]] : []));

// Match the nearest unassigned squares once. The same DOM nodes and pairings
// are kept in both directions, so a quick second click can reverse mid-motion.
function matchPixels() {
  const from = coordinates(moon);
  const to = coordinates(sun);
  const routes = from.flatMap(([x, y], i) => to.map(([tx, ty], j) => ({
    i, j, distance: (tx - x) ** 2 + (ty - y) ** 2,
  }))).sort((a, b) => a.distance - b.distance);
  const used = new Set();
  const pairs = [];
  for (const { i, j } of routes) {
    if (!pairs[i] && !used.has(j)) {
      used.add(j);
      pairs[i] = [from[i], to[j]];
    }
  }
  return pairs;
}

const pixels = matchPixels().map(([[mx, my], [sx, sy]], index) => {
  // Keep the squares in several close lanes of one curved stream.
  const lane = (index % 5 - 2) * 0.32;
  return {
    moon: [mx, my],
    sun: [sx, sy],
    route: `path("M ${mx} ${my} C ${mx - 2} ${my + 3}, -1 ${11 + lane}, -1.2 ${16 + lane} C -1.4 ${22 + lane}, 3 ${26 + lane}, 8 ${23.2 + lane} C 14 ${21 + lane}, 14.2 ${14.2 + lane}, 11.7 ${11.5 + lane} C 10 8, ${sx + 1.2} ${sy + 3}, ${sx} ${sy}")`,
    time: 1080 + (index % 9) * 19,
  };
});

export default function ThemeSwitcher({ theme, onChange }) {
  const dark = theme === 'dark';
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
  return (
    <button type="button" className="header-tool" title={label} aria-label={label} onClick={onChange}>
      <svg className="theme-glyph" data-sun={dark || undefined} viewBox="0 0 11 11" width="22" height="22"
        aria-hidden="true" focusable="false">
        <path className="theme-glyph__moon"
          d="M8.45 1.25C5.1 .38 2 2.64 2 5.5s3.1 5.12 6.45 4.25c-2.27-.7-3.82-2.13-3.82-4.25s1.55-3.55 3.82-4.25Z" />
        {pixels.map((pixel, index) => {
          const [x, y] = dark ? pixel.sun : pixel.moon;
          return <rect key={index} x={x + 0.08} y={y + 0.08} width=".84" height=".84"
            style={{
              '--pixel-stream': pixel.route,
              '--pixel-flow-time': `${pixel.time}ms`,
            }} />;
        })}
      </svg>
    </button>
  );
}
