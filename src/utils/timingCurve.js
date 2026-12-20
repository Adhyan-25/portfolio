// Sample the original CSS timing curves once, then look up each tile's progress.
export function timingCurve(x1, y1, x2, y2) {
  const bezier = (a, b, t) => 3 * (1 - t) * t * ((1 - t) * a + t * b) + t ** 3;
  const samples = new Float32Array(1001);
  let index = 0;
  for (let i = 0; i <= 2000; i++) {
    const t = i / 2000;
    const x = Math.round(bezier(x1, x2, t) * 1000);
    while (index <= x) samples[index++] = bezier(y1, y2, t);
  }
  return (progress) => progress >= 1 ? 1 : samples[Math.max(0, Math.round(progress * 1000))];
}
