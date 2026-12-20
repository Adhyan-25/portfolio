// A resting bitmap needs just one path. The pointer brush animates individual tiles.
export function PixelTiles({ points, interactive, size = 0.8, offsetX = 0, offsetY = 0, className = 'pixel-heading-tile' }) {
  if (!interactive) {
    const square = `h${size}v${size}h-${size}Z`;
    return <path d={points.map(([x, y]) => `M${x} ${y}${square}`).join('')} />;
  }

  return points.map(([x, y]) => (
    <rect key={x + ':' + y} className={className} x={x} y={y} width={size} height={size}
      data-pixel-x={x + offsetX + size / 2} data-pixel-y={y + offsetY + size / 2} />
  ));
}
