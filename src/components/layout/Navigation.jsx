import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Menu, Terminal, X } from 'lucide-react';
import { profile } from '../../data/profile.js';
import { sections } from '../../data/sections.js';
import { useActiveSection } from '../../hooks/useActiveSection.js';
import ThemeSwitcher from './ThemeSwitcher.jsx';
import BrandNameFlight from './BrandNameFlight.jsx';

const NAV_LINKS = ['projects', 'skills', 'about', 'contact'].map((id) => sections.find((section) => section.id === id));
const SECTION_IDS = NAV_LINKS.map(({ id }) => id);

export default function Navigation({ projectPage, theme, onToggleTheme, onOpenTerminal, mounted }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  const brandName = useRef(null);
  const active = useActiveSection(mounted && !projectPage ? SECTION_IDS : null);

  useEffect(() => {
    if (!open) return undefined;
    const onEscape = (event) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      toggle.current?.focus();
    };
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, [open]);

  function visitSection(event, id) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    setOpen(false);
    const section = document.getElementById(id);
    if (!section) return;
    if (!section.hasAttribute('tabindex')) section.setAttribute('tabindex', '-1');
    section.focus({ preventScroll: true });
  }

  const links = (
    <ul>
      {NAV_LINKS.map(({ id, label }) => (
        <li key={id}>
          <a href={`#${id}`} onClick={(event) => visitSection(event, id)} aria-current={active === id ? 'location' : undefined}>
            {id === 'projects' ? 'Work' : label}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <header className="site-header">
      <div className="container wrap site-header__inner">
        <a className="brand" data-brand-home={!projectPage ? "" : undefined} aria-label={profile.name} href={projectPage ? '/' : '#top'} onClick={() => setOpen(false)}>
          <span className="brand__mark" aria-hidden="true">
            <img className="boot-computer-mark" src="/images/pixel-computer.svg" alt="" width="31" height="20" draggable={false} />
          </span>
          <span className="brand__name" ref={brandName} aria-hidden="true">{profile.name}</span>
        </a>

        {projectPage ? (
          <a className="nav-back" href="/#projects"><ArrowLeft size={16} aria-hidden="true" /> All projects</a>
        ) : (
          <nav className="nav-desktop" aria-label="Primary">{links}</nav>
        )}

        <div className="header-actions">
          <ThemeSwitcher theme={theme} onChange={onToggleTheme} />
          <button type="button" className="header-tool header-tool--terminal" onClick={() => { setOpen(false); onOpenTerminal(); }}
            aria-label="Open terminal" title="Open terminal (/)">
            <Terminal size={18} aria-hidden="true" /><span>Terminal</span>
          </button>
          {!projectPage && (
            <button ref={toggle} type="button" className="header-tool menu-toggle" aria-expanded={open}
              aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
              {open ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
            </button>
          )}
        </div>
      </div>
      {!projectPage && <nav id="mobile-menu" className="mobile-menu" aria-label="Mobile primary" hidden={!open}>
        <div className="container wrap">{links}</div>
      </nav>}
      {mounted && !projectPage && <BrandNameFlight name={profile.name} target={brandName} />}
    </header>
  );
}
