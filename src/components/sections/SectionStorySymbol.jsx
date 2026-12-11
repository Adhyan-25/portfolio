import skills from './skillsStorySymbol.js';
import education from './educationStorySymbol.js';

const bitmaps = { skills, education };

function pixelsToPath(rows) {
  return rows.flatMap((row, y) => [...row].flatMap((pixel, x) => (
    pixel === '1' ? ['M' + (x + 0.1) + ' ' + (y + 0.1) + 'h.8v.8h-.8Z'] : []
  ))).join('');
}

const symbols = Object.fromEntries(Object.entries(bitmaps).map(([name, rows]) => [
  name, { path: pixelsToPath(rows), height: rows.length },
]));

export default function SectionStorySymbol({ name, title }) {
  const symbol = symbols[name];
  if (!symbol) return null;
  return (
    <span className="section-story-symbol" aria-hidden="true">
      <svg viewBox={['0 0 15', symbol.height].join(' ')} focusable="false" shapeRendering="crispEdges">
        <path d={symbol.path} />
        <path className="section-story-symbol__flecks" d="M1 2h.65v.65h-.65ZM4 0h.7v.7h-.7ZM10 1h.65v.65h-.65ZM13 8h.7v.7h-.7ZM6 9h.7v.7h-.7Z" />
      </svg>
      <span>{title}</span>
    </span>
  );
}
