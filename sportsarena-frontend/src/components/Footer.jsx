import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Logo />
          <p>Book pitches, courts and nets by the hour, and enter local tournaments with your team.</p>
        </div>
        <nav className="footer-links" aria-label="Footer">
          <Link to="/arenas">Browse arenas</Link>
          <Link to="/tournaments">Tournaments</Link>
          <Link to="/login">Sign in</Link>
          <Link to="/register">Create account</Link>
        </nav>
      </div>
      <div className="container footer-base">SportsArena. Smart sports facility management and online booking.</div>
    </footer>
  );
}
