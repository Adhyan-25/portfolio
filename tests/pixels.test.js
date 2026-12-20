import assert from 'node:assert/strict';
import test from 'node:test';
import { pixelFont, wordPixels } from '../src/components/sections/pixelFont.js';
import { pixelArt } from '../src/components/ui/boot/pixelArt.js';

test('the grouped path and interactive tiles have the same letter spacing and ink', () => {
  const { width, points } = wordPixels('a A');
  const rows = pixelFont.A.split('/');
  const stride = rows[0].length + 1 + 3;
  assert.equal(width, stride + rows[0].length);
  const ink = rows.flatMap((row, y) => [...row].flatMap((cell, x) =>
    cell === '1' ? [[x + .1, y + .1], [x + stride + .1, y + .1]] : []));
  assert.deepEqual(new Set(points.map(String)), new Set(ink.map(String)));
  assert.equal(wordPixels('A?'), null);
});

test('the boot sprite fits the header logo and assembles before handoff', () => {
  assert.equal(pixelArt.length, 386);
  for (const pixel of pixelArt) {
    assert.ok(pixel.x > 0 && pixel.x < 31 && pixel.y > 0 && pixel.y < 20);
    assert.ok(pixel.delay >= 0 && pixel.delay + 750 <= 3000);
    assert.match(pixel.color, /^--/);
    assert.ok(Number.isFinite(pixel.dx) && Number.isFinite(pixel.dy));
  }
});
