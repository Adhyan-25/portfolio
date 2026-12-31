import { memo } from 'react';
import { building, cloudPath, haloSun, knightPath, skyline, STREET_HEIGHT } from './buildings.js';

export const Building = memo(function Building({ slug }) {
  const { width, height, layers } = building(slug);
  return (
    <svg className="building" data-building={slug} viewBox={`0 0 ${width} ${STREET_HEIGHT}`} style={{ '--w': width, '--t': height }}
      shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      {layers.map(({ layer, d }, index) => <path key={index} className={`b-${layer}`} d={d} />)}
    </svg>
  );
});

const far = skyline(420, 60, 3);
const near = skyline(420, 44, 40);

// Decorative weather, sun and distance. Real content sits in front of it.
export function Sky({ night = false }) {
  return (
    <div className={`sky${night ? ' sky--night' : ''}`} aria-hidden="true">
      <i className="sky__band" /><i className="sky__band" /><i className="sky__band" /><i className="sky__band" /><i className="sky__band" />
      <i className="sky__stars" />
      <svg className="sky__sun" viewBox="0 0 49 32" shapeRendering="crispEdges">
        <path className="sky__ring" d={haloSun.back} />
        <path className="sky__disc" d={haloSun.disc} />
        <path className="sky__ring" d={haloSun.front} />
      </svg>
      {[1, 2, 3].map((id) => (
        <svg key={id} className={`sky__cloud sky__cloud--${id}`} viewBox="0 0 40 11" shapeRendering="crispEdges"><path d={cloudPath} /></svg>
      ))}
      <svg className="sky__line sky__line--far" viewBox="0 0 420 60" preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges"><path d={far} /></svg>
      <svg className="sky__line sky__line--near" viewBox="0 0 420 44" preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges"><path d={near} /></svg>
    </div>
  );
}

export function Knight() {
  return (
    <svg className="knight" viewBox="0 0 14 15" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      <path className="knight__cape" d={knightPath.cape} />
      <path className="knight__body" d={knightPath.body} />
      <path className="knight__shine" d={knightPath.shine} />
      <path className="knight__sword" d={knightPath.sword} />
    </svg>
  );
}

export function PixelGlyph({ rows, className = '' }) {
  const width = Math.max(...rows.map((row) => row.length));
  const d = rows.flatMap((row, y) => [...row].flatMap((cell, x) => cell === '#' || cell === '1' ? [`M${x} ${y}h1v1h-1z`] : [])).join('');
  return (
    <svg className={`pixel-glyph ${className}`.trim()} viewBox={`0 0 ${width} ${rows.length}`} style={{ '--w': width, '--h': rows.length }}
      shapeRendering="crispEdges" aria-hidden="true" focusable="false"><path d={d} /></svg>
  );
}
