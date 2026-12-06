import { useEffect, useRef } from 'react';
import { Moon, Sun } from 'lucide-react';

export default function ThemeSwitcher({ theme, onChange }) {
  const buttonRef = useRef(null);
  const handleChange = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const origin = event.detail > 0
      ? { x: event.clientX, y: event.clientY }
      : { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    onChange(origin);
  };

  useEffect(() => {
    // Chromium temporarily targets the document root while a View Transition
    // snapshot is covering the page. Preserve rapid theme toggles at the button.
    const handleTransitionPointer = (event) => {
      const button = buttonRef.current;
      if (!button || button.contains(event.target)) return;
      const rect = button.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right
        || event.clientY < rect.top || event.clientY > rect.bottom) return;
      onChange({ x: event.clientX, y: event.clientY });
    };
    document.addEventListener('pointerdown', handleTransitionPointer, true);
    return () => document.removeEventListener('pointerdown', handleTransitionPointer, true);
  }, [onChange]);

  return (
    <div className="theme-switcher" role="group" aria-label="Color mode">
      <button
        ref={buttonRef}
        type="button"
        className="chip"
        aria-pressed={theme === 'dark'}
        title={theme === 'dark' ? 'Dark mode active. Switch to light mode.' : 'Light mode active. Switch to dark mode.'}
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        onClick={handleChange}
      >
        {theme === 'dark' ? <Moon size={15} aria-hidden="true" /> : <Sun size={15} aria-hidden="true" />}
      </button>
    </div>
  );
}
