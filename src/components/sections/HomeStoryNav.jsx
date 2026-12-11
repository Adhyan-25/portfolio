import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

const chapters = [
  ['top', 'Intro'],
  ['projects', 'Work'],
  ['about', 'About'],
  ['skills', 'Skills'],
  ['education', 'Education'],
  ['contact', 'Contact'],
];

export default function HomeStoryNav() {
  const mobileMenu = useRef(null);
  const trigger = useRef(null);
  const [active, setActive] = useState('top');

  useEffect(() => {
    const isPhone = window.matchMedia('(max-width: 46rem)');
    const sections = chapters.map(([id]) => document.getElementById(id)).filter(Boolean);
    let starts = [];
    let scrollable = 0;
    let frame = 0;
    let previous = 'top';

    function update() {
      frame = 0;
      const offset = Math.max(window.scrollY, 0);
      const readingLine = offset + window.innerHeight * 0.52;
      let id = 'top';
      for (const chapter of starts) {
        if (chapter.top > readingLine) break;
        id = chapter.id;
      }
      if (offset >= scrollable - 2 && scrollable > 0) id = 'contact';
      if (id !== previous) {
        previous = id;
        setActive(id);
      }
    }

    function schedule() {
      if (isPhone.matches && !frame) frame = requestAnimationFrame(update);
    }

    function measure() {
      if (!isPhone.matches) return;
      starts = sections.map((section) => ({ id: section.id, top: section.getBoundingClientRect().top + window.scrollY }));
      scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 0);
      schedule();
    }

    const observer = 'ResizeObserver' in window ? new ResizeObserver(measure) : null;
    observer?.observe(document.body);
    sections.forEach((section) => observer?.observe(section));
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', measure);
    window.addEventListener('pageshow', measure);
    measure();

    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', measure);
      window.removeEventListener('pageshow', measure);
      cancelAnimationFrame(frame);
    };
  }, []);

  const selected = Math.max(0, chapters.findIndex(([id]) => id === active));

  function jumpToChapter(event, id) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    mobileMenu.current.open = false;
    const destination = document.getElementById(id);
    if (destination) {
      if (!destination.hasAttribute('tabindex')) destination.setAttribute('tabindex', '-1');
      destination.focus({ preventScroll: true });
    }
  }

  function chapterLinks() {
    return chapters.map(([id, label], index) => (
      <li key={id}>
        <a href={'#' + id} aria-current={active === id ? 'location' : undefined}
          onClick={(event) => jumpToChapter(event, id)}>
          <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
          {label}
        </a>
      </li>
    ));
  }

  return (
    <nav className="home-story-nav" aria-label="Portfolio chapters">
      <details className="home-story-nav__mobile" ref={mobileMenu}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && mobileMenu.current.open) {
            event.preventDefault();
            mobileMenu.current.open = false;
            trigger.current.focus({ preventScroll: true });
          }
        }}>
        <summary className="container wrap home-story-nav__summary" ref={trigger}>
          <span>Chapters</span>
          <span className="home-story-nav__current">
            <span aria-hidden="true">{String(selected + 1).padStart(2, '0')} / {String(chapters.length).padStart(2, '0')}</span>
            {chapters[selected][1]}
            <ChevronDown size={17} strokeWidth={1.8} aria-hidden="true" />
          </span>
        </summary>
        <ol className="container wrap home-story-nav__menu">{chapterLinks()}</ol>
      </details>
    </nav>
  );
}
