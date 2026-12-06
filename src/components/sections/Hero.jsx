import Terminal from '../terminal/Terminal.jsx';

const HOVER_SYMBOLS = ['+', '×', '{', '}', '/', '0', '1', '*', '>'];
const CELL_SIZE = 22;

export default function Hero({ resume, theme, active, onAction }) {
  const onPointerMove = (event) => {
    if (
      event.pointerType === 'touch'
      || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) return;

    const hero = event.currentTarget;
    if (event.target instanceof Element && event.target.closest('.terminal')) {
      hero.dataset.hoverActive = 'false';
      return;
    }

    const bounds = hero.getBoundingClientRect();
    const column = Math.floor((event.clientX - bounds.left) / CELL_SIZE);
    const row = Math.floor((event.clientY - bounds.top) / CELL_SIZE);
    const cell = `${column}:${row}`;
    if (hero.dataset.hoverCell === cell) {
      if (hero.dataset.hoverActive !== 'true') hero.dataset.hoverActive = 'true';
      return;
    }

    hero.dataset.hoverCell = cell;
    hero.dataset.hoverActive = 'true';
    hero.style.setProperty('--hero-grid-x', `${column * CELL_SIZE + CELL_SIZE / 2}px`);
    hero.style.setProperty('--hero-grid-y', `${row * CELL_SIZE + CELL_SIZE / 2}px`);
    hero.style.setProperty('--hero-glyph', `"${HOVER_SYMBOLS[(column * 7 + row * 11) % HOVER_SYMBOLS.length]}"`);
  };

  return (
    <section
      id="top"
      className="hero"
      aria-label="Introduction"
      onPointerMove={onPointerMove}
      onPointerLeave={(event) => { event.currentTarget.dataset.hoverActive = 'false'; }}
    >
      <span className="hero__glyph-reveal" aria-hidden="true" />
      <div className="container">
        <Terminal resume={resume} theme={theme} active={active} onAction={onAction} />
      </div>
    </section>
  );
}
