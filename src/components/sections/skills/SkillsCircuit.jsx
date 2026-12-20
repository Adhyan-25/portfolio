import { skillCircuitGlyphs } from '../skillCircuitGlyphs.js';
import { usePixelMotion } from '../PixelTitle.jsx';
import { useSkillsCircuit } from './useSkillsCircuit.js';

const bezel = Array.from({ length: 20 }, (_, y) => Array.from({ length: 23 }, (_, x) => (
  ((y === 0 || y === 18) && x >= 2 && x <= 20)
  || ((x === 0 || x === 22) && y >= 2 && y <= 16)
  || ((y === 1 || y === 17) && (x === 1 || x === 21))
  || (y === 19 && x >= 8 && x <= 14)
) ? [x, y] : null).filter(Boolean)).flat();
// The resting symbol uses the exact ink positions of the grouped animated masks.
const settledTiles = Object.fromEntries(Object.entries(skillCircuitGlyphs).map(([name, paths]) => [
  name, [...paths.join('').matchAll(/M([\d.]+) ([\d.]+)h/g)].map(([, x, y]) => [+x, +y]),
]));
const tileDrift = [[0, 0], [1, -1.1], [-1.6, 0.7], [1.7, 1.2], [-2, -1.6], [2.65, -1.2], [-2.8, 1.55]];

export default function SkillsCircuit({ title }) {
  const { symbol, screen, pair } = useSkillsCircuit();
  const { heading: brush, pointerEvents } = usePixelMotion(pair.to ? pair.from + ':' + pair.to : pair.from);

  const layers = pair.to ? [[pair.from, 'outgoing'], [pair.to, 'incoming']] : [[pair.from, 'single']];
  return (
    <span ref={brush} className="section-story-symbol" aria-hidden="true" {...pointerEvents}>
      <svg ref={symbol} data-pixel-word="" viewBox="0 0 23 20" className="skills-circuit__terminal" focusable="false" shapeRendering="crispEdges">
        <defs>
          <clipPath id="skills-glyph-screen"><rect x=".2" y=".2" width="14.6" height="14.6" /></clipPath>
        </defs>
        <rect className="skills-circuit__hit-area" width="23" height="20" fill="transparent" />
        <g className="skills-circuit__bezel">
          {bezel.map(([x, y]) => (
            <rect key={x + ':' + y} className="pixel-heading-tile" x={x + .065} y={y + .065} width=".87" height=".87"
              data-pixel-x={x + .5} data-pixel-y={y + .5} />
          ))}
        </g>
        <g ref={screen} className="skills-circuit__screen" transform="translate(4 2)" clipPath="url(#skills-glyph-screen)">
          {layers.map(([name, layer]) => (
            <g key={name} className="skills-circuit__glyph" data-glyph={name} data-layer={layer}>
              {layer === 'single' ? settledTiles[name]?.map(([x, y]) => (
                <rect key={x + ':' + y} className="pixel-heading-tile" x={x} y={y} width=".84" height=".84"
                  data-pixel-x={x + 4.42} data-pixel-y={y + 2.42} />
              )) : skillCircuitGlyphs[name]?.map((path, rank) => path && (
                <path key={rank} className="skills-circuit__tiles" d={path} style={{
                  '--skill-tile-rank': rank,
                  '--tile-drift-x': tileDrift[rank][0] + 'px',
                  '--tile-drift-y': tileDrift[rank][1] + 'px',
                }} />
              ))}
            </g>
          ))}
          {pair.to && (
            <g className="skills-circuit__flecks">
              <path d="M3 5h.7v.7h-.7ZM6 3h.7v.7h-.7ZM9 7h.7v.7h-.7ZM4 10h.7v.7h-.7ZM11 11h.7v.7h-.7Z" />
              <path d="M4 4h.7v.7h-.7ZM10 4h.7v.7h-.7ZM7 8h.7v.7h-.7ZM8 11h.7v.7h-.7ZM11 8h.7v.7h-.7Z" />
            </g>
          )}
        </g>
      </svg>
      <span>{title}</span>
    </span>
  );
}
