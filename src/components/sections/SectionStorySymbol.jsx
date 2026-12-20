import education from './educationStorySymbol.js';
import { usePixelMotion } from './PixelTitle.jsx';
import SkillsCircuit from './skills/SkillsCircuit.jsx';
import { PixelTiles } from './PixelTiles.jsx';

const bitmaps = { education };

const symbols = Object.fromEntries(Object.entries(bitmaps).map(([name, rows]) => [
  name, {
    height: rows.length,
    tiles: rows.flatMap((row, y) => [...row].flatMap((pixel, x) => pixel === '1' ? [{ x, y }] : [])),
  },
]));

function StaticStorySymbol({ name, title }) {
  const { heading, pointerEvents, interactive } = usePixelMotion(name);
  const symbol = symbols[name];
  if (!symbol) return null;
  const split = Math.ceil(symbol.height / 2);
  return (
    <span ref={heading} className="section-story-symbol" aria-hidden="true" {...pointerEvents}>
      <svg viewBox={['0 0 15', symbol.height].join(' ')} data-pixel-word="" focusable="false" shapeRendering="crispEdges">
        <g className="section-story-symbol__art">
          {['top', 'bottom'].map((half) => (
            <g key={half} className={'section-story-symbol__half section-story-symbol__half--' + half}>
              <PixelTiles interactive={interactive} points={symbol.tiles
                .filter(({ y }) => half === 'top' ? y < split : y >= split)
                .map(({ x, y }) => [x + 0.1, y + 0.1])} />
            </g>
          ))}
        </g>
        <path className="section-story-symbol__flecks" d="M1 2h.65v.65h-.65ZM4 0h.7v.7h-.7ZM10 1h.65v.65h-.65ZM13 8h.7v.7h-.7ZM6 9h.7v.7h-.7Z" />
        <rect className="section-story-symbol__brush" width="15" height={symbol.height} fill="transparent" />
      </svg>
      <span>{title}</span>
    </span>
  );
}

export default function SectionStorySymbol({ name, title }) {
  return name === 'skills' ? <SkillsCircuit title={title} /> : <StaticStorySymbol name={name} title={title} />;
}
