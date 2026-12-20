import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { pixelFont, wordPixels } from './pixelFont.js';
import { PixelTiles } from './PixelTiles.jsx';

export const PixelWord = memo(function PixelWord({ word, wordClass = 'hero__pixel-word', tileClass = 'hero__name-pixel', showLabel = true, interactive }) {
  const bitmap = wordPixels(word);
  if (!bitmap) return word;

  return (
    <>
      {showLabel && <span className="sr-only">{word}</span>}
      <svg className={wordClass} data-pixel-word="" viewBox={'0 0 ' + bitmap.width + ' 7'} width={bitmap.width} height="7"
        preserveAspectRatio="xMinYMid meet" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
        <PixelTiles points={bitmap.points} className={tileClass} interactive={interactive} />
      </svg>
    </>
  );
});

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
      const squared = dx * dx + dy * dy;
      if (squared >= brushRadius * brushRadius) return;
      const distance = Math.sqrt(squared);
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
  const [interactive, setInteractive] = useState(false);
  const reduced = useRef(false);
  const heading = useRef(null);
  const pointerMotion = useRef({ frame: 0, releaseTimer: 0, point: null, contact: null, words: null, tiles: new Map() });

  function settle() {
    const pointer = pointerMotion.current;
    clearPixelPointer(pointer);
    // Keep the rectangles for the 150 ms return transition, then restore the path.
    pointer.releaseTimer = window.setTimeout(() => {
      pointer.words = null;
      setInteractive(false);
    }, 180);
  }

  useLayoutEffect(() => {
    const pointer = pointerMotion.current;
    if (interactive && pointer.point && heading.current) {
      moveNearbyPixels(heading.current, pointer.point, pointer);
    }
  }, [interactive]);

  useEffect(() => {
    const pointer = pointerMotion.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stopOnReduce = () => {
      reduced.current = motion.matches;
      if (reduced.current) {
        clearPixelPointer(pointer);
        pointer.words = null;
        setInteractive(false);
      }
    };
    stopOnReduce();
    motion.addEventListener('change', stopOnReduce);
    return () => {
      motion.removeEventListener('change', stopOnReduce);
      clearPixelPointer(pointer);
      pointer.words = null;
    };
  }, [contentKey]);
  function queuePixelPoint(event) {
    if (reduced.current) return;
    const pointer = pointerMotion.current;
    window.clearTimeout(pointer.releaseTimer);
    pointer.releaseTimer = 0;
    pointer.point = { x: event.clientX, y: event.clientY };
    if (!interactive) {
      setInteractive(true);
      return;
    }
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
    if (quickTap) pointer.releaseTimer = window.setTimeout(settle, 105);
    else settle();
  }

  function leavePixelPointer(event) {
    const pointer = pointerMotion.current;
    if (event.pointerType === 'mouse' || pointer.contact?.id === event.pointerId) settle();
  }

  return {
    heading,
    interactive,
    clear: settle,
    pointerEvents: {
      // Scrolling underneath a stationary mouse also fires pointerenter. Only
      // expand the bitmap for a moving pointer or an actual touch/pen press.
      onPointerMove: movePixelPointer,
      onPointerDown: pressPixelPointer,
      onPointerUp: releasePixelPointer,
      onPointerLeave: leavePixelPointer,
      onPointerCancel: leavePixelPointer,
    },
  };
}

export const PixelHeadingText = memo(function PixelHeadingText({ text, className = '' }) {
  const { heading, pointerEvents, interactive } = usePixelMotion(text);
  const words = text.trim().split(/\s+/);
  if (!text.trim() || words.some((word) => [...word.toUpperCase()].some((letter) => !pixelFont[letter]))) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span ref={heading} className={('pixel-heading-text ' + className).trim()} {...pointerEvents}>
      <span className="sr-only">{text}</span>
      {words.map((word, index) => <PixelWord key={index + '-' + word} word={word} showLabel={false}
        wordClass="pixel-heading-word" tileClass="pixel-heading-tile" interactive={interactive} />)}
    </span>
  );
});
