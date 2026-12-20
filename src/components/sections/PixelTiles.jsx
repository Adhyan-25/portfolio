import { registerBitmap } from './pixelBrush.js';

export function PixelTiles({ points, size = .8, offsetX = 0, offsetY = 0 }) {
  const square = `h${size}v${size}h-${size}Z`;
  const cells = points.map(([x, y]) => `M${x} ${y}${square}`);
  const ink = cells.join('');
  return <path d={ink} data-bitmap="" ref={path => {
    if (path) registerBitmap(path, { points, cells, ink, square, size, offsetX, offsetY });
  }} />;
}
