import { themes } from '../../data/themes.js';
import { Moon, Sun } from 'lucide-react';

export default function ThemeSwitcher({ theme, onChange }) {
  return (
    <div className="theme-switcher" role="group" aria-label="Color mode">
      {themes.map((t) => (
        <button
          key={t.id}
          type="button"
          className="chip"
          aria-pressed={theme === t.id}
          title={t.description}
          onClick={() => onChange(t.id)}
        >
          {t.id === 'light' ? <Sun size={14} aria-hidden="true" /> : <Moon size={14} aria-hidden="true" />}
          {t.label}
        </button>
      ))}
    </div>
  );
}
