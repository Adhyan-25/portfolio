import { profile } from '../../data/profile.js';
import { MOD_KEY } from '../../utils/platform.js';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <p className="site-footer__signoff">Thanks for stopping by.</p>
        <div className="site-footer__row">
          <p className="dim site-footer__hint">
            Search the portfolio with {MOD_KEY} K.
          </p>
        </div>
        <div className="site-footer__row">
          <p>
            © {new Date().getFullYear()} {profile.name}
          </p>
          <p className="dim">Built with React and Vite.</p>
        </div>
      </div>
    </footer>
  );
}
