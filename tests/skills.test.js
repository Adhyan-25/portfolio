import assert from 'node:assert/strict';
import test from 'node:test';
import { circuitFrame, visibleCards } from '../src/components/sections/skills/circuitFrame.js';
import { touchPositionsFor } from '../src/components/sections/skills/touchPositions.js';

const cards = ['first', 'second'];
const layout = { centres: [0, 100], anchorLine: 110, firstHold: 20, introDistance: 80, touchStage: true };

test('the touch reel holds each card and shows both during a turn', () => {
  const at = top => [...visibleCards(cards, circuitFrame(layout, top)).keys()];
  assert.deepEqual(at(100), ['first']);
  assert.deepEqual(at(0), ['first']);
  assert.deepEqual(at(-50), cards);
  assert.deepEqual(at(-100), ['second']);
  assert.deepEqual(at(-500), ['second']);
});

test('a short viewport keeps the primary card when two cannot fit', () => {
  const stage = { height: 400, slot: 180, heights: [140, 150], gap: 14, top: 12, titleHeight: 96, bodyGap: 18 };
  const frame = circuitFrame(layout, -55);
  const visible = visibleCards(cards, frame);
  const positions = touchPositionsFor(stage, cards, visible, frame);
  assert.deepEqual([...visible.keys()], ['second']);
  assert.equal(positions.get('second'), 141);
});
