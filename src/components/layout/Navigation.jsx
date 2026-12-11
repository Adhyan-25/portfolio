import { useEffect, useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import { profile } from '../../data/profile.js';
import { sections } from '../../data/sections.js';
import { useActiveSection } from '../../hooks/useActiveSection.js';
import { MOD_KEY } from '../../utils/platform.js';
import SocialLinks from './SocialLinks.jsx';
import ThemeSwitcher from './ThemeSwitcher.jsx';

const primarySections = [{ id: 'live-work', label: 'Work' }, ...sections.filter(({ id }) => id === 'about' || id === 'contact')];
const SECTION_IDS = primarySections.map(({ id }) => id);

// Sticky header: brand, section links (the current one is highlighted), social
// icons and command-palette button. Collapses into a menu below 992px.
export default function Navigation({ onOpenPalette, theme, onThemeChange, onHome }) {
  const [open, setOpen] = useState(false);
  const active = useActiveSection(SECTION_IDS);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const links = (
    <ul>
      {primarySections.map((item) => (
        <li key={item.id}>
          <a href={`#${item.id}`} onClick={close} aria-current={active === item.id ? 'true' : undefined}>
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <a className="brand" href="#top" onClick={(event) => { event.preventDefault(); close(); onHome(); }}>
          <span className="brand__name">
            {profile.name}
          </span>
        </a>

        <nav className="nav-desktop" aria-label="Primary">
          {links}
        </nav>

        <div className="header-actions">
          <SocialLinks variant="icons" />
          <button
            type="button"
            className="btn btn--small btn--ghost"
            onClick={onOpenPalette}
            aria-label={`Search portfolio (${MOD_KEY} K)`}
            title={`Search portfolio (${MOD_KEY} K)`}
          >
            <Search size={16} aria-hidden="true" />
            <span className="wide-only">Search</span>
            <kbd className="wide-only">{MOD_KEY} K</kbd>
          </button>
        </div>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>

        <ThemeSwitcher theme={theme} onChange={onThemeChange} />
      </div>

      {open && (
        <div id="mobile-menu" className="mobile-menu">
          <div className="container">
            <nav aria-label="Mobile primary">{links}</nav>
            <SocialLinks variant="full" onClick={close} />
            <div className="mobile-menu__actions">
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => {
                  close();
                  onOpenPalette();
                }}
              >
                <Search size={16} aria-hidden="true" />
                <span>Search and actions</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
