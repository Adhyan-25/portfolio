// Run manually with Node 22+ after changing the notebook palette. No browser-side drawing.
import { mkdirSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

const folder = new URL('../src/styles/highlights/textures/', import.meta.url);
mkdirSync(folder, { recursive: true });

function uint32(n) {
  const buffer = Buffer.alloc(4);
  buffer.writeUInt32BE(n);
  return buffer;
}

function chunk(type, data = Buffer.alloc(0)) {
  const bytes = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([uint32(data.length), bytes, uint32(crc32(bytes))]);
}

// Unfiltered RGBA rows compress well for the narrow strips used here.
function texture(name, width, height, sample) {
  const stride = width * 4 + 1;
  const rows = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const rgba = sample((x + 0.5) / width, (y + 0.5) / height);
      rows.set(new Uint8ClampedArray(rgba), y * stride + 1 + x * 4);
    }
  }
  const header = Buffer.concat([uint32(width), uint32(height), Buffer.from([8, 6, 0, 0, 0])]);
  writeFileSync(new URL(name + '.png', folder), Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', header),
    chunk('IDAT', deflateSync(rows, { level: 9 })), chunk('IEND'),
  ]));
}

const fade = (r, g, b, opacity) => x => [r, g, b, 255 * opacity * (1 - x)];
texture('cover-spine', 128, 1, fade(49, 31, 16, 0.24));
texture('cover-rim', 8, 1, x => [255, 244, 210, 255 * 0.3 * x]);
texture('cover-grain', 1, 4, (_, y) => [52, 35, 20, y < 0.25 ? 10 : 0]);
texture('curl', 256, 1, x => x < 0.32
  ? [72, 44, 18, 255 * 0.29 * (1 - x / 0.32)]
  : [255, 255, 255, 255 * 0.18 * (x - 0.32) / 0.68]);
texture('shadow', 256, 1, fade(57, 40, 22, 1));

for (const dark of [false, true]) {
  const suffix = dark ? '-dark' : '';
  const rule = dark ? [222, 194, 141, 0.2] : [116, 86, 47, 0.19];
  const edge = dark ? [232, 196, 132] : [105, 75, 34];
  const paper = dark ? [44, 41, 46] : [247, 239, 217];
  const accent = dark ? [232, 196, 119] : [134, 101, 31];
  const surface = dark ? [45, 34, 49] : [247, 241, 226];
  const outer = dark ? [61, 48, 67] : [214, 200, 166];

  // Five 1.4rem + 1px rules make an integral 117px tile at the default font size.
  texture('rules' + suffix, 1, 585, (_, y) =>
    [...rule.slice(0, 3), (y * 117) % 23.4 > 22.4 ? 255 * rule[3] : 0]);
  texture('binding' + suffix, 32, 1, fade(...rule));
  texture('spine' + suffix, 32, 1, fade(...edge, 0.27));
  texture('stack' + suffix, 1, 3, (_, y) => y < 2 / 3 ? [...paper, 255] : [...edge, 255 * 0.27]);
  texture('hole' + suffix, 32, 32, (x, y) =>
    [...edge, 255 * 0.27 * Math.min(1, (0.5 - Math.hypot(x - 0.5, y - 0.5)) / 0.1)]);
  texture('preview' + suffix, 96, 96, (x, y) => {
    const t = Math.hypot(x - 0.5, y - 0.5) * Math.SQRT2;
    return [...surface.map((v, i) => v + (outer[i] - v) * t), 255];
  });
  texture('glow' + suffix, 128, 128, (x, y) => {
    const radius = Math.hypot((x - 0.5) / 0.5, (y - 0.38) / 0.62) / Math.SQRT2;
    return [...accent, 255 * 0.08 * (1 - radius / 0.69)];
  });
}
