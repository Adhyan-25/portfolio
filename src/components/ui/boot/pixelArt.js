const palette = {
  K: 'var(--boot-pixel-ink)', G: 'var(--boot-pixel-gold)', L: 'var(--boot-pixel-bright)', C: 'var(--bg)',
  S: 'var(--boot-pixel-mid)', W: 'var(--boot-pixel-screen)', D: 'var(--boot-pixel-deep)', B: 'var(--boot-pixel-ink)', T: 'var(--boot-pixel-gold)',
};

export function randomAt(index, salt) {
  const value = Math.sin((index + 1) * 12.9898 + salt * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

function createPixelArt() {
  const width = 31;
  const height = 20;
  const grid = Array.from({ length: height }, () => Array(width).fill('.'));
  const pixel = (x, y, color) => {
    if (x >= 0 && x < width && y >= 0 && y < height) grid[y][x] = color;
  };
  const rect = (x, y, w, h, color) => {
    for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) pixel(x + dx, y + dy, color);
  };

  // A small pixel computer and coffee cup, drawn from the reference's 31 × 20 sprite.
  rect(2, 0, 20, 14, 'K'); rect(3, 1, 18, 12, 'G'); rect(4, 2, 16, 9, 'W');
  pixel(6, 3, 'D'); pixel(7, 4, 'D'); pixel(8, 5, 'D'); pixel(7, 6, 'D'); pixel(6, 7, 'D');
  rect(11, 3, 6, 1, 'L'); rect(11, 5, 4, 1, 'S'); rect(16, 5, 2, 1, 'L');
  rect(11, 7, 3, 1, 'S'); rect(15, 7, 3, 1, 'L'); rect(6, 9, 2, 1, 'B'); pixel(18, 12, 'W');
  rect(10, 14, 4, 2, 'K'); rect(7, 16, 10, 2, 'K'); rect(8, 16, 8, 1, 'G');
  rect(3, 18, 17, 2, 'K');
  for (let x = 4; x < 19; x += 2) pixel(x, 18, 'S');
  rect(24, 12, 5, 6, 'K'); rect(25, 13, 3, 1, 'G'); rect(25, 14, 1, 3, 'S');
  pixel(29, 13, 'K'); pixel(30, 14, 'K'); pixel(30, 15, 'K'); pixel(29, 16, 'K'); rect(23, 18, 7, 1, 'K');
  pixel(25, 10, 'T'); pixel(26, 9, 'T'); pixel(27, 10, 'T');

  const art = [];
  let index = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const color = grid[y][x];
      if (color === '.') continue;
      const angle = randomAt(index, 1) * Math.PI * 2;
      const distance = 520 + randomAt(index, 2) * 420;
      const delay = (0.2 + randomAt(index, 3) * 1.9).toFixed(2);
      const steam = color === 'T';
      const blink = color === 'B';
      art.push({
        key: index,
        x: x + 0.5,
        y: y + 0.5,
        color: palette[color],
        left: `${(x / width) * 100}%`,
        top: `${(y / height) * 100}%`,
        delay: steam || blink ? `${delay}s, 2.6s` : `${delay}s`,
        className: `boot__pixel${steam ? ' boot__pixel--steam' : ''}${blink ? ' boot__pixel--blink' : ''}`,
        dx: `${Math.round(Math.cos(angle) * distance)}px`,
        dy: `${Math.round(Math.sin(angle) * distance)}px`,
      });
      index++;
    }
  }
  return art;
}

export const pixelArt = createPixelArt();
