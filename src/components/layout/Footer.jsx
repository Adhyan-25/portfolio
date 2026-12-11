import { ArrowUp } from 'lucide-react';
import { profile } from '../../data/profile.js';
import { MOD_KEY } from '../../utils/platform.js';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container wrap site-footer__inner">
        <p>© {new Date().getFullYear()} {profile.name}</p>
        <p className="site-footer__hint">Press <kbd>/</kbd> for the terminal or <kbd>{MOD_KEY} K</kbd> to search.</p>
        <a href="#main">Back to top <ArrowUp size={15} aria-hidden="true" /></a>
      </div>
    </footer>
  );
}
