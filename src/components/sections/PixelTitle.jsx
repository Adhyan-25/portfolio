import { memo } from 'react';
import { pixelFont, wordPixels } from './pixelFont.js';
import { PixelTiles } from './PixelTiles.jsx';
import { usePixelMotion } from './usePixelMotion.js';

export const PixelWord = memo(function PixelWord({ word, wordClass = 'hero__pixel-word', showLabel = true }) {
  const bitmap = wordPixels(word);
  if (!bitmap) return word;

  return (
    <>
      {showLabel && <span className="sr-only">{word}</span>}
      <svg className={wordClass} data-pixel-word="" viewBox={'0 0 ' + bitmap.width + ' 7'} width={bitmap.width} height="7"
        preserveAspectRatio="xMinYMid meet" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
        <PixelTiles points={bitmap.points} />
      </svg>
    </>
  );
});

export const PixelHeadingText = memo(function PixelHeadingText({ text, className = '' }) {
  const { heading, pointerEvents } = usePixelMotion(text);
  const words = text.trim().split(/\s+/);
  if (!text.trim() || words.some((word) => [...word.toUpperCase()].some((letter) => !pixelFont[letter]))) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span ref={heading} className={('pixel-heading-text ' + className).trim()} {...pointerEvents}>
      <span className="sr-only">{text}</span>
      {words.map((word, index) => <PixelWord key={index + '-' + word} word={word} showLabel={false}
        wordClass="pixel-heading-word" />)}
    </span>
  );
});
