import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { pixelFont } from './pixelFont.js';
import { usePixelMotion } from './PixelTitle.jsx';
import { PixelTiles } from './PixelTiles.jsx';
import { interests } from '../../data/interests.js';

const desktopInterestMorphMedia = '(min-width: 61rem) and (min-height: 40rem) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
const phoneInterestMorphMedia = [
  '(max-width: 53rem) and (min-height: 30rem) and (pointer: coarse) and (prefers-reduced-motion: no-preference)',
  '(max-width: 62rem) and (min-height: 20rem) and (orientation: landscape) and (pointer: coarse) and (prefers-reduced-motion: no-preference)',
].join(', ');
export const interestMorphMedia = desktopInterestMorphMedia + ', ' + phoneInterestMorphMedia;
const shapes = {
  running: [
    '00110000000000', '01111000000110', '01111000001111', '01110000001111', '00111000001110',
    '00011000000111', '00000000000011', '00110000000000', '00111000000110', '00011000000111', '00000000000011',
  ],
  'working-out': [
    '000000000000000', '011000000000110', '011100000001110', '111100000001111', '111111111111111',
    '111100000001111', '011100000001110', '011000000000110', '000000000000000',
  ],
  philosophy: [
    '110000000000011', '111100000001111', '101111010111101', '100001111100001', '100000010000001',
    '101110010011101', '100000010000001', '101110010011101', '111100010001111', '001111111111100',
  ],
  'classic-literature': [
    '011100000011100', '010111100010110', '011100101011010', '010100101010110', '010100101010100',
    '010101101010100', '010100100110100', '010100100111100', '011111111111110', '111111111111111',
  ],
  music: [
    '000001111100000', '000111000111000', '001100000001100', '011000000000110', '010000000000010',
    '110000000000011', '111100000001111', '111100000001111', '111100000001111', '011000000000110',
  ],
};

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const smooth = (value) => value * value * (3 - 2 * value);
const phoneCrossfade = (progress) => smooth(clamp((progress - 0.24) / 0.53));
const wordWidth = [...'ABOUT'].reduce((width, letter) => width + pixelFont[letter].split('/')[0].length + 1, -1);

function iconPixels(rows) {
  const width = Math.max(...rows.map((row) => row.length));
  const left = (wordWidth - width) / 2;
  return rows.flatMap((row, y) => [...row].flatMap((pixel, x) => (
    pixel === '1' ? [[left + x + 0.1, y + 0.2]] : []
  )));
}

const sequence = interests.map(({ id }) => id).filter((id) => shapes[id]);
const silhouettes = sequence.map((id) => ({ id, pixels: iconPixels(shapes[id]) }));
const introReadingHold = 0.22;
const switchDistance = 0.28;
const settleDistance = 0.58;
const beatDistance = switchDistance + settleDistance;
const finalReadingHold = 1.7;
const phoneFinalReadingHold = 0.92;
const trackDistance = introReadingHold + (sequence.length - 1) * beatDistance + switchDistance + finalReadingHold;

const PixelIcons = memo(function PixelIcons({ interactive }) {
  return (
    <svg viewBox={'0 0 ' + wordWidth + ' 11'} width={wordWidth} height="11" focusable="false" data-pixel-word="">
      {silhouettes.map(({ id, pixels }) => (
        <g key={id} data-symbol={id}>
          <PixelTiles points={pixels} interactive={interactive} className="about-interest-morph__tile" />
        </g>
      ))}
      <rect className="about-interest-morph__brush" x={(wordWidth - 16) / 2} width="16" height="11" fill="transparent" />
      <path className="about-interest-morph__flecks" d="M6 4h.75v.75h-.75ZM9 2h.7v.7h-.7ZM10 8h.7v.7h-.7ZM14 5h.8v.8h-.8ZM17 1h.7v.7h-.7ZM18 9h.75v.75h-.75ZM23 4h.65v.65h-.65Z" />
    </svg>
  );
});

export default function InterestPixelMorph({ trigger, interest, auto, onScrollInterest }) {
  const [host, setHost] = useState(null);
  const { heading: figure, pointerEvents, clear, interactive } = usePixelMotion('about-interests');
  const clearBrush = useRef(clear);
  useLayoutEffect(() => { clearBrush.current = clear; });
  const selection = useRef({ id: interest?.id, auto });
  const repaint = useRef(null);

  useLayoutEffect(() => {
    const modeChanged = selection.current.auto !== auto;
    selection.current = { id: interest?.id, auto };
    if (!auto || modeChanged) repaint.current?.();
  }, [interest?.id, auto]);

  useEffect(() => {
    const preference = window.matchMedia(interestMorphMedia);
    const sync = () => {
      setHost(preference.matches ? trigger.current?.closest('#about')?.querySelector('#about-title') : null);
      if (!preference.matches) onScrollInterest(null);
    };
    sync();
    preference.addEventListener('change', sync);
    return () => preference.removeEventListener('change', sync);
  }, [trigger, onScrollInterest]);

  useLayoutEffect(() => {
    const stage = figure.current;
    const anchor = trigger.current;
    const section = host?.closest('#about');
    const header = document.querySelector('.site-header');
    if (!host || !stage || !anchor || !section) return undefined;
    const icons = new Map([...stage.querySelectorAll('[data-symbol]')].map((node) => [node.dataset.symbol, node]));
    const prose = section.querySelector('.section__body > .about');
    const phone = window.matchMedia(phoneInterestMorphMedia);
    const reader = section.querySelector('.section__layout');
    const title = host.querySelector('.section-title-text');
    const faces = new Map([...anchor.querySelectorAll('[data-about-interest]')]
      .map((node) => [node.dataset.aboutInterest, node]));
    const reel = anchor.querySelector('.interest-panel');
    const headingStyles = ['--about-title-x', '--about-title-y', '--about-title-center', '--about-intro-alpha'];
    const titleCenter = () => {
      if (!reader || !title) return;
      const stageRect = reader.getBoundingClientRect();
      const titleRect = title.getBoundingClientRect();
      // Recover the unshifted title without resetting it and forcing another
      // layout on each resize as the browser toolbar moves.
      const [shiftX = 0, shiftY = 0] = getComputedStyle(title).translate.split(' ').map(value => parseFloat(value) || 0);
      host.style.setProperty('--about-title-x',
        (stageRect.left + (stageRect.width - titleRect.width) / 2 - titleRect.left + shiftX).toFixed(2) + 'px');
      host.style.setProperty('--about-title-y',
        (stageRect.top + (stageRect.height - titleRect.height) / 2 - titleRect.top + shiftY).toFixed(2) + 'px');
    };
    let compact = phone.matches;
    let headerInset = header?.offsetHeight ?? 72;
    let scale = compact ? 0.7 : 1;
    let distance = trackDistance - (compact ? finalReadingHold - phoneFinalReadingHold : 0);
    const readPhoneHeight = () => {
      const styles = reader && getComputedStyle(reader);
      const stageHeight = parseFloat(styles?.minBlockSize);
      const pinInset = parseFloat(styles?.top);
      return Number.isFinite(stageHeight) ? stageHeight + (Number.isFinite(pinInset) ? pinInset : headerInset) : window.innerHeight;
    };
    let phoneHeight = compact ? readPhoneHeight() : 0;
    const sizeRunway = () => section.style.setProperty('--about-interest-runway', (distance * scale * 100).toFixed(2) + 'svh');
    sizeRunway();
    titleCenter();
    let frame = 0;
    let previousPosition;
    let previousActive;
    let previousFrom;
    let previousTo;
    let previousIntro;
    let sectionTop;

    const paint = () => {
      frame = 0;
      const height = compact ? phoneHeight : window.innerHeight;
      const scroll = window.scrollY;
      sectionTop ??= section.getBoundingClientRect().top + scroll;
      const travel = clamp((headerInset + scroll - sectionTop) / (height * scale), 0, distance);
      const elapsed = Math.max(0, travel - introReadingHold);
      const beat = Math.min(sequence.length - 1, Math.floor(elapsed / beatDistance));
      const local = clamp((elapsed - beat * beatDistance) / switchDistance);
      const intro = beat === 0 ? local : 1;
      const { id, auto: autoSelection } = selection.current;
      const automatic = autoSelection && !anchor.contains(document.activeElement);
      const from = automatic && beat > 0 && local < 1 ? sequence[beat - 1] : undefined;
      const to = automatic ? sequence[beat] : id;
      const active = from && local < 0.5 ? from : to;
      const amount = automatic || intro < 1 ? local : 1;
      const position = [intro.toFixed(3), amount.toFixed(3), from, to, automatic].join(':');
      if (position === previousPosition) return;
      previousPosition = position;

      if (automatic && active && active !== previousActive) onScrollInterest(active);
      previousActive = automatic ? active : undefined;
      if (stage.dataset.interest !== (active ?? '')) stage.dataset.interest = active ?? '';
      const brushReady = intro === 1 && amount === 1 && !!to;
      if (stage.hasAttribute('data-about-brush') && !brushReady) clearBrush.current();
      stage.toggleAttribute('data-about-brush', brushReady);

      if (from !== previousFrom || to !== previousTo) {
        // Switch at most two static paths. No individual pixel is moved or updated.
        for (const key of new Set([previousFrom, previousTo, from, to])) {
          const icon = icons.get(key);
          if (icon) icon.dataset.face = key === to ? 'in' : key === from ? 'out' : '';
          const face = faces.get(key);
          if (face) {
            if (from && (key === from || key === to)) face.dataset.aboutReel = key === to ? 'incoming' : 'outgoing';
            else delete face.dataset.aboutReel;
          }
        }
        previousFrom = from;
        previousTo = to;
      }

      if (intro !== previousIntro) {
        previousIntro = intro;
        const reveal = compact ? phoneCrossfade(intro) : smooth(clamp((intro - 0.43) / 0.44));
        const word = 1 - (compact ? phoneCrossfade(intro) : smooth(clamp((intro - 0.02) / 0.46)));
        host.style.setProperty('--about-title-center', word.toFixed(3));
        host.style.setProperty('--about-intro-alpha', word.toFixed(3));
        prose?.style.setProperty('--about-intro-alpha', word.toFixed(3));
        anchor.style.setProperty('--about-interests-alpha', reveal.toFixed(3));
        anchor.style.setProperty('--about-interest-hit', reveal > 0.6 ? 'auto' : 'none');
        stage.dataset.morphing = String(intro > 0);
      }

      reel?.style.setProperty('--about-reel-progress', amount.toFixed(3));
      const incoming = compact ? phoneCrossfade(amount) : smooth(clamp((amount - 0.42) / 0.45));
      const outgoing = 1 - (compact ? incoming : smooth(clamp(amount / 0.52)));
      stage.style.setProperty('--interest-in', incoming.toFixed(3));
      stage.style.setProperty('--interest-out', outgoing.toFixed(3));
      stage.style.setProperty('--interest-fleck-alpha', (Math.sin(Math.PI * amount) * 0.70).toFixed(3));
      stage.style.setProperty('--interest-fleck-travel', amount.toFixed(3));
      stage.style.setProperty('--interest-caption', (to ? Math.max(incoming, from ? outgoing : 0) : 0).toFixed(3));
    };

    const queue = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const resize = () => {
      sectionTop = undefined;
      headerInset = header?.offsetHeight ?? 72;
      if (compact !== phone.matches) {
        compact = phone.matches;
        scale = compact ? 0.7 : 1;
        distance = trackDistance - (compact ? finalReadingHold - phoneFinalReadingHold : 0);
        previousPosition = undefined;
        previousIntro = undefined;
        sizeRunway();
      }
      if (compact) phoneHeight = readPhoneHeight();
      titleCenter();
      previousPosition = undefined;
      previousIntro = undefined;
      queue();
    };
    repaint.current = queue;
    paint();
    const observeScroll = (nearby) => {
      if (nearby) window.addEventListener('scroll', queue, { passive: true });
      else window.removeEventListener('scroll', queue);
      sectionTop = undefined;
      queue();
    };
    const proximity = window.IntersectionObserver && new IntersectionObserver(
      ([entry]) => observeScroll(entry.isIntersecting), { rootMargin: '300px 0px' },
    );
    if (proximity) proximity.observe(section);
    else observeScroll(true);
    const bounds = window.ResizeObserver && new ResizeObserver(() => {
      sectionTop = undefined;
      queue();
    });
    bounds?.observe(document.body);
    window.addEventListener('resize', resize);
    return () => {
      proximity?.disconnect();
      bounds?.disconnect();
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(frame);
      section.style.removeProperty('--about-interest-runway');
      headingStyles.forEach((property) => host.style.removeProperty(property));
      prose?.style.removeProperty('--about-intro-alpha');
      anchor.style.removeProperty('--about-interests-alpha');
      anchor.style.removeProperty('--about-interest-hit');
      reel?.style.removeProperty('--about-reel-progress');
      faces.forEach((face) => delete face.dataset.aboutReel);
      repaint.current = null;
    };
  }, [host, trigger, onScrollInterest]);

  if (!host) return null;
  return createPortal(
    <span ref={figure} className="about-interest-morph" aria-hidden="true" {...pointerEvents}>
      <PixelIcons interactive={interactive} />
      <span className="about-interest-morph__caption">{interest?.name}</span>
    </span>,
    host,
  );
}
