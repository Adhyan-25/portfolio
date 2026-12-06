import { themes } from '../../data/themes.js';
import { Moon, Sun } from 'lucide-react';

export default function ThemeSwitcher({ theme, onChange }) {
  const handleChange = (event, id) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const origin = event.detail > 0
      ? { x: event.clientX, y: event.clientY }
      : { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    onChange(id, origin);
  };

  return (
    <div className="theme-switcher" role="group" aria-label="Color mode">
      {themes.map((t) => (
        <button
          key={t.id}
          type="button"
          className="chip"
          aria-pressed={theme === t.id}
          title={t.description}
          aria-label={`Switch to ${t.label.toLowerCase()} mode`}
          onClick={(event) => handleChange(event, t.id)}
        >
          {t.id === 'light' ? <Sun size={14} aria-hidden="true" /> : <Moon size={14} aria-hidden="true" />}
        </button>
      ))}
    </div>
  );
}
