// Writes the street's pixel buildings as boxes, so Blender builds the same designs.
// Run: node scripts/blender/export-buildings.mjs > buildings.json
import { readFileSync } from 'node:fs';
import { building, STREET_HEIGHT } from '../../src/components/city/buildings.js';
import { projects } from '../../src/data/projects.js';

const css = readFileSync(new URL('../../src/styles/city.css', import.meta.url), 'utf8');
console.log(JSON.stringify(projects.map(({ slug, featured }) => {
  const { width, height, layers } = building(slug);
  const colors = Object.fromEntries([...css.match(new RegExp(`data-building='${slug}'\\] \\{([^}]*)`))[1]
    .matchAll(/--(\w+): (#\w+)/g)].map(([, name, value]) => [name, value]));
  return {
    slug, featured: Boolean(featured), width, height, colors,
    layers: layers.map(({ layer, d }) => ({
      layer,
      boxes: [...d.matchAll(/M([\d.-]+) ([\d.-]+)h([\d.-]+)v([\d.-]+)/g)].map(([, x, y, w, h]) => [+x, STREET_HEIGHT - y - h, +w, +h]),
    })),
  };
})));
