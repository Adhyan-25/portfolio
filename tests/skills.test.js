import assert from 'node:assert/strict';
import test from 'node:test';
import { circuitFrame, visibleCards } from '../src/components/sections/skills/circuitFrame.js';
import { touchPositionsFor } from '../src/components/sections/skills/touchPositions.js';
import { createCircuitPainter } from '../src/components/sections/skills/paintCircuit.js';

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

test('the title and visible faces own their motion styles and reset on exit', () => {
  const element = () => ({
    dataset: {},
    style: {
      setProperty(key, value) { this[key] = value; },
      removeProperty(key) { delete this[key]; },
    },
  });
  const heading = element();
  const section = { ...element(), querySelector: () => heading, toggleAttribute() {}, removeAttribute() {} };
  const faces = [element(), element()];
  const painter = createCircuitPainter(section, faces);
  const stage = { height: 720, slot: 480, heights: [140, 150], gap: 14, top: 12, titleHeight: 96, bodyGap: 18 };
  const paintAt = top => painter.paint({ ...layout, touchStage: stage }, circuitFrame(layout, top));
  paintAt(60);
  assert.equal(heading.style['--skills-intro'], .5);
  assert.equal(faces[0].style.opacity, 0);
  paintAt(-50);
  assert.deepEqual(faces.map(card => card.dataset.skillReel), ['outgoing', 'incoming']);
  assert.deepEqual(faces.map(card => card.style.opacity), [1, 1]);
  paintAt(0);
  assert.equal(faces[1].style.opacity, undefined);
  assert.equal(section.style['--skills-intro'], undefined);
  painter.reset();
  assert.equal(heading.style['--skills-intro'], undefined);
  for (const face of faces) {
    assert.equal(face.style.opacity, undefined);
    assert.equal(face.style.translate, undefined);
    assert.equal(face.dataset.skillReel, undefined);
  }
});
