import { Moon, Sun } from 'lucide-react';

export default function ThemeSwitcher({ theme, onChange }) {
  const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  return (
    <button type="button" className="header-tool" title={label} aria-label={label} onClick={onChange}>
      {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
    </button>
  );
}
