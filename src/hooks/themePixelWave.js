import '../styles/theme-pixel-wave.css';

let activeWave;
let waveFrame = 0;

export function playThemePixelWave(onTurn) {
  cancelAnimationFrame(waveFrame);
  waveFrame = 0;
  activeWave?.remove();
  activeWave = undefined;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof Path2D !== 'function') {
    onTurn();
    return;
  }

  const root = document.documentElement;
  const width = root.clientWidth;
  const height = root.clientHeight;
  const palette = getComputedStyle(root);
  const previousBackground = palette.getPropertyValue('--bg').trim();
  const previousBorder = palette.getPropertyValue('--border').trim();
  const cell = width < 640 ? 28 : 48;
  const columns = Math.max(10, Math.min(30, Math.round(width / cell)));
  const rows = Math.max(6, Math.min(20, Math.round(height / cell)));
  const size = Math.round(Math.min(width / columns, height / rows) * .82);
  const button = document.querySelector('.theme-glyph')?.getBoundingClientRect();
  const startX = button ? button.x + button.width / 2 : width * .82;
  const startY = button ? button.y + button.height / 2 : 0;
  const diagonal = Math.max(1, Math.hypot(width, height));

  const wave = document.createElement('canvas');
  const context = wave.getContext('2d');
  if (!context || !previousBackground) {
    onTurn();
    return;
  }
  wave.className = 'theme-pixel-wave';
  wave.setAttribute('aria-hidden', 'true');
  wave.width = width;
  wave.height = height;

  const tiles = [];
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const salt = (column * 7 + row * 11) % 13;
      if (salt > 7) continue;
      const x = (column + .5) * width / columns;
      const y = (row + .5) * height / rows;
      const delay = Math.round(141 * Math.hypot(x - startX, y - startY) / diagonal) + salt * 2;
      tiles.push({ x, y, delay, turn: (column + row) % 2 ? -1 : 1, drift: (salt % 5 - 2) * 5 });
    }
  }
  document.body.append(wave);
  activeWave = wave;
  const started = performance.now();
  const duration = 380;
  const turnAt = Math.min(...tiles.map(({ delay }) => delay)) + duration * .56;
  const end = Math.max(...tiles.map(({ delay }) => delay)) + duration;
  const half = size / 2;
  let nextBackground = '';

  // One drawing surface beats a compositor layer per tile. Batch fills by
  // color and opacity so the number of drawing calls stays small.
  function draw(time) {
    if (activeWave !== wave) return;
    const elapsed = time - started;
    if (!nextBackground && elapsed >= turnAt) {
      onTurn();
      nextBackground = getComputedStyle(root).getPropertyValue('--bg').trim() || previousBackground;
    }
    if (elapsed >= end) {
      wave.remove();
      activeWave = undefined;
      waveFrame = 0;
      return;
    }
    const oldFace = new Path2D();
    const newFaces = Array.from({ length: 4 }, () => new Path2D());
    for (const { x, y, delay, turn, drift } of tiles) {
      const step = Math.max(0, (elapsed - delay) / duration);
      if (step >= 1) continue;
      const phase = Math.max(0, (step - .12) / .88);
      const turnAngle = Math.PI * phase * phase * (3 - 2 * phase);
      const lean = Math.sin(turnAngle);
      const halfWidth = Math.abs(Math.cos(turnAngle)) * half;
      const centerX = x + drift * lean;
      const centerY = y - 6 * lean;
      const slope = turn * lean * half * .17;
      const path = phase < .5 ? oldFace : newFaces[Math.min(3, Math.floor((1 - phase) * 8))];
      path.moveTo(centerX - halfWidth, centerY - half + slope);
      path.lineTo(centerX + halfWidth, centerY - half - slope);
      path.lineTo(centerX + halfWidth, centerY + half + slope);
      path.lineTo(centerX - halfWidth, centerY + half - slope);
      path.closePath();
    }
    context.clearRect(0, 0, width, height);
    context.fillStyle = previousBackground;
    context.globalAlpha = .86;
    context.fill(oldFace);
    if (!nextBackground) {
      context.strokeStyle = previousBorder;
      context.globalAlpha = Math.min(.42, elapsed / turnAt * .55);
      context.stroke(oldFace);
    }
    context.fillStyle = nextBackground || previousBackground;
    newFaces.forEach((path, index) => {
      context.globalAlpha = (index + 1) * .14;
      context.fill(path);
    });
    waveFrame = requestAnimationFrame(draw);
  }
  draw(started);
}
