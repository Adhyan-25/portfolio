import assert from 'node:assert/strict';
import test from 'node:test';
import { pixelFont, wordPixels } from '../src/components/sections/pixelFont.js';
import { pixelArt } from '../src/components/ui/boot/pixelArt.js';
import { irisHole, pixelCircle } from '../src/utils/pixelIris.js';
import { aimBrush, brushOffsets, paintBrush, registerBitmap } from '../src/components/sections/pixelBrush.js';

test('the grouped path preserves letter spacing and ink', () => {
  const { width, points } = wordPixels('a A');
  const rows = pixelFont.A.split('/');
  const stride = rows[0].length + 1 + 3;
  assert.equal(width, stride + rows[0].length);
  const ink = rows.flatMap((row, y) => [...row].flatMap((cell, x) =>
    cell === '1' ? [[x + .1, y + .1], [x + stride + .1, y + .1]] : []));
  assert.deepEqual(new Set(points.map(String)), new Set(ink.map(String)));
  assert.equal(wordPixels('A?'), null);
});

test('the brush moves only nearby pixels and respects translated glyphs', () => {
  const glyph = { points: [[0, 0], [2, 0], [12, 1]], size: .8, offsetX: 4, offsetY: 2 };
  const offsets = brushOffsets(glyph, { x: 4.4, y: 2.4 });
  assert.deepEqual(offsets.get(0), [2.1, 0]);
  assert.ok(Math.abs(offsets.get(1)[0] - 1.5) < 1e-6);
  assert.equal(offsets.has(2), false);
  assert.equal(brushOffsets(glyph, null).size, 0);
});

test('a released brush returns to the exact original path and stops requesting frames', () => {
  const square = 'h.8v.8h-.8Z';
  const ink = 'M0 0' + square;
  const bitmap = { ink, square, cells: [ink], points: [[0, 0]], size: .8, offsetX: 0, offsetY: 0 };
  const path = { closest: () => null, setAttribute(key, value) { this[key] = value; } };
  const word = { querySelectorAll: () => [path] };
  const heading = { querySelectorAll: () => [word] };
  registerBitmap(path, bitmap);
  const active = new Map([[path, { current: new Map([[0, [2, 0]]]) }]]);
  aimBrush(heading, null, active, 10);
  assert.equal(paintBrush(active, 85), true);
  assert.notEqual(path.d, ink);
  assert.equal(paintBrush(active, 160), false);
  assert.equal(path.d, ink);
  assert.equal(active.size, 0);
});

test('the boot sprite fits the header logo and assembles before handoff', () => {
  assert.equal(pixelArt.length, 386);
  for (const pixel of pixelArt) {
    assert.ok(pixel.x > 0 && pixel.x < 31 && pixel.y > 0 && pixel.y < 20);
    assert.ok(pixel.delay >= 0 && pixel.delay + .32 <= 1);
    assert.match(pixel.color, /^--/);
    assert.ok(Number.isFinite(pixel.dx) && Number.isFinite(pixel.dy));
  }
});

test('the scene iris stays on its grid and its hole is a closed path', () => {
  const points = pixelCircle(100, 50, 40, 10);
  assert.ok(points.every(([x, y]) => (x - 100) % 10 === 0 && (y - 50) % 10 === 0));
  assert.equal(Math.max(...points.map(([x]) => x)), 140);
  assert.deepEqual(pixelCircle(5, 5, 0, 10), [[5, 5], [5, 5], [5, 5]]);
  assert.match(irisHole(200, 100, 100, 50, 40, 10), /^polygon\(evenodd,0px 0px,/);
});
