import { useLayoutEffect, useRef } from 'react';

export function useDesktopNotebook(chapters) {
  const reel = useRef(null);

  useLayoutEffect(() => {
    const root = reel.current;
    const story = root?.closest('.work-story');
    const intro = chapters.current?.querySelector('.work-story__intro-runway');
    const markers = [...(chapters.current?.querySelectorAll('[data-chapter]') ?? [])];
    const pages = [...(root?.querySelectorAll('.work-story__notebook-page') ?? [])];
    if (!root || !story || !intro || !markers.length || pages.length !== markers.length) return undefined;
    const cover = root.querySelector('.work-story__notebook-cover');
    const links = root.querySelector('.work-story__reel-links');
    const preview = story.querySelector('.work-story__stage');
    let frame = 0;
    let landmarks;
    let disposed = false;
    let previousIntroPhase;
    let previousPosition = '';
    let previousIntro = '';
    let previousOffstage;
    const clamp = (value) => Math.min(1, Math.max(0, value));
    const smooth = (value) => value * value * (3 - 2 * value);

    // Keep document landmarks in a read-only pass. A normal wheel frame
    // uses scrollY and cached numbers, not layout reads from animated elements.
    function measureLayout(scrollY) {
      const height = window.innerHeight;
      const lead = intro.getBoundingClientRect();
      const storyBounds = story.getBoundingClientRect();
      const introLine = Math.max(92, Math.round(height * 0.17));
      const readingLine = Math.round(height * 0.44);

      return {
        introStart: scrollY + lead.top - introLine,
        introSpan: lead.height,
        centerShift: (story.clientWidth - root.offsetWidth) / 2,
        sceneStart: scrollY + storyBounds.top - height,
        sceneEnd: scrollY + storyBounds.bottom,
        boundaries: markers.slice(1).map((marker) => scrollY + marker.getBoundingClientRect().top - readingLine),
        turnRange: height * 0.575,
      };
    }

    function paintPage() {
      frame = 0;
      const scrollY = window.scrollY;
      const layout = (landmarks ??= measureLayout(scrollY));
      const offstage = scrollY <= layout.sceneStart || scrollY >= layout.sceneEnd;
      if (offstage === previousOffstage && offstage) return;
      const openDistance = scrollY - layout.introStart;
      // Account for scroll positions rounded to a physical pixel at either end.
      const introProgress = layout.introSpan <= 0 || openDistance >= layout.introSpan - 0.75 ? 1
        : openDistance <= 0.75 ? 0 : clamp(openDistance / layout.introSpan);
      const introShift = layout.centerShift * (1 - smooth(introProgress));
      const arrival = smooth(clamp((introProgress - 0.24) / 0.76));
      const { boundaries, turnRange } = layout;
      let basePage = 0;
      let turningPage = -1;
      let progress = 0;

      for (let index = 0; index < boundaries.length; index += 1) {
        const edge = boundaries[index];
        if (scrollY <= edge - turnRange) break;
        if (turnRange > 0 && scrollY < edge + turnRange) {
          basePage = index + 1;
          turningPage = index;
          progress = (scrollY - edge + turnRange) / (turnRange * 2);
          break;
        }
        basePage = index + 1;
      }

      if (offstage !== previousOffstage) {
        story.dataset.sceneOffstage = String(offstage);
        previousOffstage = offstage;
      }

      const introPosition = introProgress.toFixed(4) + ':' + introShift.toFixed(2);
      if (introPosition !== previousIntro) {
        const phase = introProgress === 0 ? 'closed' : introProgress === 1 ? 'open' : 'opening';
        if (phase !== previousIntroPhase) {
          story.dataset.introPhase = phase;
          previousIntroPhase = phase;
        }
        // Keep the moving cover independent of the screenshots and other sheets.
        root.style.setProperty('--notebook-intro-progress', introProgress.toFixed(4));
        root.style.translate = introShift.toFixed(2) + 'px 0';
        cover.style.transform = 'rotateY(' + (-180 * introProgress).toFixed(2) + 'deg)';
        preview.style.opacity = links.style.opacity = arrival.toFixed(4);
        previousIntro = introPosition;
      }

      const position = basePage + ':' + turningPage;
      if (position !== previousPosition) {
        pages.forEach((page, index) => {
          page.dataset.page = index === basePage ? 'base' : index === turningPage ? 'turning' : 'hidden';
        });
        previousPosition = position;
      }
      if (turningPage >= 0) {
        const sheet = pages[turningPage];
        sheet.style.setProperty('--notebook-angle', (-180 * progress).toFixed(2) + 'deg');
        sheet.style.setProperty('--notebook-curl', Math.sin(progress * Math.PI).toFixed(4));
      }
    }

    function queuePaint() {
      if (landmarks && previousOffstage && (window.scrollY <= landmarks.sceneStart || window.scrollY >= landmarks.sceneEnd)) return;
      if (!frame) frame = window.requestAnimationFrame(paintPage);
    }

    function invalidateLayout() {
      landmarks = undefined;
      queuePaint();
    }

    paintPage();
    window.addEventListener('scroll', queuePaint, { passive: true });
    window.addEventListener('resize', invalidateLayout, { passive: true });
    window.addEventListener('pageshow', invalidateLayout);
    const observer = 'ResizeObserver' in window ? new ResizeObserver(invalidateLayout) : null;
    // The story's offset also changes when preceding content or the header grows.
    const home = story.closest('.home-story');
    const hero = home?.querySelector('.hero');
    const header = document.querySelector('.site-header');
    [intro, story, root, home, hero, header, ...markers].filter(Boolean).forEach((element) => observer?.observe(element));
    document.fonts?.ready.then(() => { if (!disposed) invalidateLayout(); });
    return () => {
      disposed = true;
      window.removeEventListener('scroll', queuePaint);
      window.removeEventListener('resize', invalidateLayout);
      window.removeEventListener('pageshow', invalidateLayout);
      observer?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
      delete story.dataset.introPhase;
      delete story.dataset.sceneOffstage;
      preview.style.removeProperty('opacity');
    };
  }, [chapters]);

  return reel;
}
