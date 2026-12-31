import assert from 'node:assert/strict';
import test from 'node:test';
import { building, STREET_HEIGHT } from '../src/components/city/buildings.js';
import { projects } from '../src/data/projects.js';
import { projectsUsing, skillGroups } from '../src/data/skills.js';

test('every project gets a building that fits the street', () => {
  for (const { slug } of projects) {
    const { width, height, layers } = building(slug);
    assert.ok(width > 0 && height <= STREET_HEIGHT, slug + ' is taller than the street');
    assert.ok(layers.some(({ layer }) => layer === 'win'), slug + ' has no windows to light');
  }
  assert.equal(building('not-built-yet').custom, false);
});

test('a skill lights only the projects that list it', () => {
  const using = (name) => projectsUsing(skillGroups.flatMap(({ items }) => items).find((item) => item.name === name), projects).map(({ slug }) => slug);
  assert.deepEqual(using('Rust'), ['halodive']);
  assert.deepEqual(using('Model Context Protocol (MCP)'), ['magicmarket']);
  assert.deepEqual(using('Tries'), []);
  for (const item of skillGroups.flatMap(({ items }) => items)) {
    for (const name of item.tech ?? []) {
      assert.ok(projects.some(({ technologies }) => technologies.includes(name)), name + ' matches no project');
    }
  }
});
