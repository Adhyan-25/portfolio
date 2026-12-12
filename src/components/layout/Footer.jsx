import { ArrowUp } from 'lucide-react';
import { profile } from '../../data/profile.js';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container wrap site-footer__inner">
        <p>© {new Date().getFullYear()} {profile.name}</p>
        <a href="#main">Back to top <ArrowUp size={15} aria-hidden="true" /></a>
      </div>
    </footer>
  );
}
