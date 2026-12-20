import { useLayoutEffect, useRef, useState } from 'react';
import { featuredPreviewProjects as featured } from '../../../data/projects.js';

function paintMobileNotebookTurn(book, turn) {
  book.style.setProperty('--mobile-turn-angle', (-178 * Number(turn)).toFixed(2) + 'deg');
  book.style.setProperty('--mobile-fold-shadow', (Math.sin(Number(turn) * Math.PI) * 0.24).toFixed(3));
}

export function useMobileNotebook() {
  const [scene, setScene] = useState({ front: 0, back: -1, page: 0, turn: '0.000' });
  const runway = useRef(null);
  const stage = useRef(null);
  const track = useRef(null);
  const committedScene = useRef(scene);
  const latestTurn = useRef(null);

  useLayoutEffect(() => {
    committedScene.current = scene;
    const latest = latestTurn.current;
    paintMobileNotebookTurn(stage.current, latest?.scene === scene ? latest.turn : scene.turn);
  }, [scene]);

  useLayoutEffect(() => {
    const book = stage.current;
    const rail = track.current;
    let frame = 0;
    let layout;
    let nextScene = committedScene.current;

    function measure() {
      const height = book.offsetHeight + 'px';
      if (book.style.getPropertyValue('--notebook-box-height') !== height) {
        book.style.setProperty('--notebook-box-height', height);
      }
      const top = parseFloat(getComputedStyle(book).top) || 0;
      const scrollTop = window.scrollY;
      const stickyStart = runway.current.getBoundingClientRect().top + scrollTop - top;
      const section = book.closest('#projects');
      const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const sectionStart = section.getBoundingClientRect().top + scrollTop - scrollPadding;
      // A Work jump must show the unturned cover even when the book is already centered.
      return {
        origin: Math.max(stickyStart, sectionStart),
        step: rail.offsetHeight / (featured.length + 0.55),
      };
    }

    function paint() {
      frame = 0;
      const { origin, step } = (layout ??= measure());
      if (!step) return;
      const offset = Math.max(0, Math.min(featured.length, (window.scrollY - origin) / step));
      const index = Math.floor(offset);
      const phase = index === featured.length ? 0 : Math.min(1, Math.max(0, (offset - index - 0.22) / 0.46));
      const front = phase === 1 ? index + 1 : index;
      const back = phase > 0 && phase < 1 ? index + 1 : -1;
      const page = phase >= 0.57 ? index + 1 : index;
      const turn = (back < 0 ? 0 : phase).toFixed(3);
      if (nextScene.front !== front || nextScene.back !== back || nextScene.page !== page) {
        nextScene = { front, back, page, turn };
        // The angle must land with the new face attributes, before the browser paints.
        latestTurn.current = { scene: nextScene, turn };
        setScene(nextScene);
      } else if (latestTurn.current?.turn !== turn) {
        latestTurn.current = { scene: nextScene, turn };
        if (committedScene.current === nextScene) paintMobileNotebookTurn(book, turn);
      }
    }

    function queue() {
      if (!frame) frame = window.requestAnimationFrame(paint);
    }
    function invalidate() {
      layout = undefined;
      queue();
    }

    paint();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', invalidate, { passive: true });
    window.addEventListener('pageshow', invalidate);
    const observer = 'ResizeObserver' in window ? new ResizeObserver(invalidate) : null;
    [book, rail, runway.current.closest('.home-story'), document.querySelector('.site-header')]
      .filter(Boolean).forEach((element) => observer?.observe(element));
    return () => {
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', invalidate);
      window.removeEventListener('pageshow', invalidate);
      observer?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return { scene, runway, stage, track };
}
