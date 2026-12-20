import { useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { wordPixels } from '../sections/pixelFont.js';
import '../../styles/brand-name-flight.css';

const svgNamespace = 'http://www.w3.org/2000/svg';
const BAND_COUNT = 8;
const clamp = (x) => Math.max(0, Math.min(1, x));
const smooth = (x) => { const t = clamp(x); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

// Use the same bitmap as the name without reading individual DOM tiles.
function makeStream(labels, art) {
  const words = labels.map((label, index) => {
    const { width, points } = wordPixels(label);
    const bins = Array.from({ length: BAND_COUNT }, () => []);
    points.forEach(([left, top]) => {
      const x = left + 0.4;
      const y = top + 0.4;
      const rank = Math.max(0, Math.min(BAND_COUNT - 1, Math.floor((x + (y - 3.5) * .3) / width * BAND_COUNT)));
      bins[rank].push({ x, y });
    });

    const group = document.createElementNS(svgNamespace, 'g');
    if (index) group.setAttribute('class', 'brand-name-flight__accent');
    const packets = bins.flatMap((tiles, rank) => {
      if (!tiles.length) return [];
      const path = document.createElementNS(svgNamespace, 'path');
      path.setAttribute('data-brand-packet', String(rank));
      path.setAttribute('d', tiles.map(({ x, y }) => 'M' + (x - .4) + ' ' + (y - .4) + 'h.8v.8h-.8z').join(''));
      group.append(path);
      const center = tiles.reduce((p, tile) => [p[0] + tile.x, p[1] + tile.y], [0, 0]).map((sum) => sum / tiles.length);
      return [{ path, center, rank }];
    });
    return { group, packets, width, height: 7 };
  });
  art.replaceChildren(...words.map(({ group }) => group));
  return words;
}

export default function BrandNameFlight({ name, target }) {
  const layer = useRef(null);

  useLayoutEffect(() => {
    const nav = target.current;
    const art = layer.current;
    const hero = document.getElementById('top');
    const origin = hero?.querySelector('.hero__name-motion');
    if (!nav || !art || !hero || !origin) return undefined;

    const [first, ...rest] = name.trim().split(/\s+/);
    const words = rest.length ? [first, rest.join(' ')] : [first];
    const originals = [...origin.querySelectorAll('[data-pixel-word]')];
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stream;
    const label = nav.firstChild;
    const start = 18;
    let length = 400;
    let geometry = [];
    let frame = 0;
    let last = -1;
    let dirty = true;
    let alive = true;

    function showOrigin(opacity) {
      origin.style.opacity = opacity;
      origin.toggleAttribute('data-name-away', opacity === 0);
    }

    function draw() {
      frame = 0;
      const y = window.scrollY;
      if (dirty) {
        dirty = false;
        last = -1;
        length = Math.max(240, Math.min(480, hero.offsetHeight * .58));
        let offset = 0;
        geometry = label?.nodeType === Node.TEXT_NODE && originals.length === words.length && originals.map((svg, i) => {
          const text = label.textContent;
          const from = svg.getBoundingClientRect();
          const match = text.toLowerCase().indexOf(words[i].toLowerCase(), offset);
          if (match < 0) return null;
          const range = document.createRange();
          range.setStart(label, match);
          offset = match + words[i].length;
          range.setEnd(label, offset);
          return { from, to: range.getBoundingClientRect(), pageY: from.y + y };
        });
      }

      const p = clamp((y - start) / length);
      if (last === p) return;
      last = p;
      const ready = Boolean(geometry && geometry.every((g) => g?.from.width && g.from.height && g.to.width));
      if (reduce.matches || !ready) {
        const docked = p >= .55;
        art.style.opacity = '0';
        nav.style.opacity = docked ? '1' : '0';
        showOrigin(docked ? 0 : 1);
        return;
      }

      const leave = smooth((p - .015) / .17);
      const dock = smooth((p - .82) / .18);
      nav.style.opacity = dock;
      showOrigin(1 - leave);
      art.style.opacity = leave * (1 - dock);
      if (p === 0 || p === 1) return;
      stream ??= makeStream(words, art);

      const singleLine = geometry.length === 2 && Math.abs(geometry[0].to.y - geometry[1].to.y) < 4;
      const sourceScroll = Math.min(y, start + 140);
      geometry.forEach(({ from, to, pageY }, i) => {
        const { packets, width, height } = stream[i];
        const sourceX = from.width / width;
        const sourceY = from.height / height;
        const targetX = to.width / width;
        const targetHeight = to.height * .76;
        const targetY = targetHeight / height;
        const targetTop = to.y + (to.height - targetHeight) / 2;

        packets.forEach(({ path, center: [cx, cy], rank }) => {
          const line = rank / (BAND_COUNT - 1);
          const t = smooth((p - .30 * line - .025 * i) / .66);
          const bend = Math.sin(Math.PI * t);
          const arcX = bend * ((singleLine && i === 1 ? from.width * .29 : 0) + (line - .5) * 22);
          const arcY = -bend * (10 + line * 44);
          const x = lerp(from.x + cx * sourceX, to.x + cx * targetX, t) + arcX;
          const top = lerp(pageY - sourceScroll + cy * sourceY, targetTop + cy * targetY, t) + arcY;
          path.setAttribute('transform', 'translate(' + x + ' ' + top + ') scale('
            + lerp(sourceX, targetX, t) + ' ' + lerp(sourceY, targetY, t) + ') translate(' + (-cx) + ' ' + (-cy) + ')');
        });
      });
    }

    const request = () => {
      if (frame || (!dirty && last === 1 && window.scrollY >= start + length)) return;
      frame = requestAnimationFrame(draw);
    };
    const measure = () => { if (alive) { dirty = true; request(); } };
    const resize = 'ResizeObserver' in window ? new ResizeObserver(measure) : null;
    resize?.observe(hero);
    resize?.observe(origin);
    resize?.observe(nav);
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', measure, { passive: true });
    reduce.addEventListener('change', measure);
    document.fonts?.ready.then(measure);
    draw();
    // Prepare the packets between intro frames instead of on the first swipe.
    const idle = !reduce.matches && !stream && window.requestIdleCallback?.(() => {
      if (!reduce.matches) stream ??= makeStream(words, art);
    });

    return () => {
      alive = false;
      if (idle) window.cancelIdleCallback(idle);
      cancelAnimationFrame(frame);
      resize?.disconnect();
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', measure);
      reduce.removeEventListener('change', measure);
      nav.style.removeProperty('opacity');
      origin.style.removeProperty('opacity');
      origin.removeAttribute('data-name-away');
    };
  }, [name, target]);

  return createPortal(
    <svg ref={layer} className="brand-name-flight" aria-hidden="true" focusable="false" />,
    document.body,
  );
}
