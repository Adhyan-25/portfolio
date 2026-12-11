import { profile } from '../../data/profile.js';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <p className="dim">© {new Date().getFullYear()} {profile.name}</p>
      </div>
    </footer>
  );
}
