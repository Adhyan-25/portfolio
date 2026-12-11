import { useEffect, useRef, useState } from 'react';
import { pixelFont } from './pixelFont.js';

const pixelInset = 0.1;

export function PixelWord({ word, wordClass = 'hero__pixel-word', tileClass = 'hero__name-pixel', showLabel = true, streamOffset = null }) {
  const letters = [...word.toUpperCase()];
  if (letters.some((letter) => letter !== ' ' && !pixelFont[letter])) return word;

  const streamWidth = streamOffset === null ? 0 : letters.reduce((width, letter) => (
    width + (letter === ' ' ? 3 : pixelFont[letter].split('/')[0].length + 1)
  ), -1);
  let left = 0;
  const shapes = letters.map((letter) => {
    const x = left;
    if (letter === ' ') {
      left += 3;
      return null;
    }
    const rows = pixelFont[letter].split('/');
    left += rows[0].length + 1;
    return (
      <g key={x} transform={'translate(' + x + ' 0)'}>
        {rows.map((row, y) => [...row].map((pixel, column) => {
          if (pixel !== '1') return null;

          const seed = (x + column) * 31 + y * 17;
          const angle = (seed % 19) * (2 * Math.PI / 19);
          const distance = 0.62 + (seed % 7) * 0.06;
          const tile = (
            <rect key={y + '-' + column} className={tileClass} x={column + pixelInset} y={y + pixelInset}
              width="0.8" height="0.8" data-pixel-x={x + column + 0.5} data-pixel-y={y + 0.5}
              style={{ '--tile-x': (Math.cos(angle) * distance).toFixed(3), '--tile-y': (Math.sin(angle) * distance).toFixed(3), '--tile-delay': (seed % 6) * 9 + 'ms' }} />
          );
          if (streamOffset === null) return tile;
          const advance = (x + column) / Math.max(1, streamWidth - 1);
          const lane = (seed % 9) / 8;
          const arrival = {
            '--name-flight-delay': Math.round(45 + streamOffset + advance * 720 + (6 - y) * 12 + lane * 22) + 'ms',
            '--name-flight-x': (-5.8 - advance * 13 - lane * 1.5).toFixed(2) + 'px',
            '--name-flight-y': (-5.2 + (y - 3) * 0.33 + lane * 1.8).toFixed(2) + 'px',
          };
          return <g key={y + '-' + column} className="hero__name-arrival" style={arrival}>{tile}</g>;
        }))}
      </g>
    );
  });

  return (
    <>
      {showLabel && <span className="sr-only">{word}</span>}
      <svg className={wordClass} data-pixel-word="" viewBox={'0 0 ' + (left - 1) + ' 7'} width={left - 1} height="7"
        preserveAspectRatio="xMinYMid meet" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
        {shapes}
      </svg>
    </>
  );
}

const brushRadius = 4.5;

function clearPixelPointer(pointer) {
  cancelAnimationFrame(pointer.frame);
  window.clearTimeout(pointer.releaseTimer);
  pointer.frame = 0;
  pointer.releaseTimer = 0;
  pointer.point = null;
  pointer.contact = null;
  pointer.tiles.forEach((_, tile) => tile.style.removeProperty('translate'));
  pointer.tiles.clear();
}

function moveNearbyPixels(heading, { x, y }, pointer) {
  const next = new Map();
  pointer.words ??= [...heading.querySelectorAll("[data-pixel-word]")].map((word) => ({
    word,
    tiles: [...word.querySelectorAll("[data-pixel-x]")].map((tile) => [tile, +tile.dataset.pixelX, +tile.dataset.pixelY]),
  }));
  pointer.words.forEach(({ word, tiles }) => {
    const matrix = word.getScreenCTM();
    if (!matrix) return;
    const point = new DOMPoint(x, y).matrixTransform(matrix.inverse());
    const { width, height } = word.viewBox.baseVal;
    if (point.x < -brushRadius || point.x > width + brushRadius
        || point.y < -brushRadius || point.y > height + brushRadius) return;

    // One coordinate conversion per word; no per-tile layout reads.
    tiles.forEach(([tile, tileX, tileY]) => {
      const dx = tileX - point.x;
      const dy = tileY - point.y;
      const distance = Math.hypot(dx, dy);
      if (distance >= brushRadius) return;
      const strength = 2.7 * (1 - distance / brushRadius);
      const offset = distance < 0.05 ? '2.1px 0' : (dx / distance * strength).toFixed(2) + 'px ' + (dy / distance * strength).toFixed(2) + 'px';
      next.set(tile, offset);
    });
  });

  pointer.tiles.forEach((_, tile) => { if (!next.has(tile)) tile.style.removeProperty('translate'); });
  next.forEach((offset, tile) => { if (pointer.tiles.get(tile) !== offset) tile.style.translate = offset; });
  pointer.tiles = next;
}

export function usePixelMotion(contentKey) {
  const [scattering, setScattering] = useState(false);
  const heading = useRef(null);
  const pointerMotion = useRef({ frame: 0, releaseTimer: 0, point: null, contact: null, words: null, tiles: new Map() });

  useEffect(() => {
    const pointer = pointerMotion.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stopOnReduce = () => {
      if (motion.matches) {
        clearPixelPointer(pointer);
        setScattering(false);
      }
    };
    motion.addEventListener('change', stopOnReduce);
    return () => {
      motion.removeEventListener('change', stopOnReduce);
      clearPixelPointer(pointer);
      pointer.words = null;
    };
  }, [contentKey]);
  useEffect(() => {
    if (!scattering) return undefined;
    const timer = window.setTimeout(() => setScattering(false), 690);
    return () => window.clearTimeout(timer);
  }, [scattering]);

  function queuePixelPoint(event) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const pointer = pointerMotion.current;
    if (scattering) setScattering(false);
    window.clearTimeout(pointer.releaseTimer);
    pointer.releaseTimer = 0;
    pointer.point = { x: event.clientX, y: event.clientY };
    if (!pointer.frame) {
      pointer.frame = requestAnimationFrame(() => {
        pointer.frame = 0;
        if (heading.current && pointer.point) moveNearbyPixels(heading.current, pointer.point, pointer);
      });
    }
  }

  function movePixelPointer(event) {
    if (event.pointerType === 'mouse' || pointerMotion.current.contact?.id === event.pointerId) queuePixelPoint(event);
  }

  function pressPixelPointer(event) {
    if (event.pointerType === 'mouse' || !event.isPrimary) return;
    pointerMotion.current.contact = { id: event.pointerId, start: performance.now() };
    queuePixelPoint(event);
  }

  function releasePixelPointer(event) {
    const pointer = pointerMotion.current;
    if (pointer.contact?.id !== event.pointerId) return;
    const quickTap = performance.now() - pointer.contact.start < 130;
    pointer.contact = null;
    // A fast tap still gets a visible response before its tiles settle.
    if (quickTap) pointer.releaseTimer = window.setTimeout(() => clearPixelPointer(pointer), 105);
    else clearPixelPointer(pointer);
  }

  function leavePixelPointer(event) {
    const pointer = pointerMotion.current;
    if (event.pointerType === 'mouse' || pointer.contact?.id === event.pointerId) clearPixelPointer(pointer);
  }

  function replay(event) {
    if (event.detail !== 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    clearPixelPointer(pointerMotion.current);
    setScattering(true);
  }

  return {
    heading, scattering, replay,
    pointerEvents: {
      onPointerEnter: movePixelPointer,
      onPointerMove: movePixelPointer,
      onPointerDown: pressPixelPointer,
      onPointerUp: releasePixelPointer,
      onPointerLeave: leavePixelPointer,
      onPointerCancel: leavePixelPointer,
    },
  };
}

export function PixelHeadingText({ text, className = '' }) {
  const { heading, pointerEvents } = usePixelMotion(text);
  const words = text.trim().split(/\s+/);
  if (!text.trim() || words.some((word) => [...word.toUpperCase()].some((letter) => !pixelFont[letter]))) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span ref={heading} className={('pixel-heading-text ' + className).trim()} {...pointerEvents}>
      <span className="sr-only">{text}</span>
      {words.map((word, index) => <PixelWord key={index + '-' + word} word={word} showLabel={false}
        wordClass="pixel-heading-word" tileClass="pixel-heading-tile" />)}
    </span>
  );
}
