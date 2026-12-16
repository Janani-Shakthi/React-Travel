import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  return (
    <header className="site-header">
      <nav className="nav-shell" aria-label="Main navigation">
        <Link className="brand" to="/" onClick={closeMenu} aria-label="Vcation home"><span>Vcation</span></Link>
        <button className="menu-toggle" type="button" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><span /><span /><span /></button>
        <div className={`nav-links ${menuOpen ? 'is-open' : ''}`}>
          <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
          <NavLink to="/explore" onClick={closeMenu}>Explore</NavLink>
          <Link to="/#how-it-works" onClick={closeMenu}>How it works</Link>
          <Link to="/app/dashboard" onClick={closeMenu}>Sign in</Link>
          <Link className="nav-login" to="/app/dashboard" onClick={closeMenu}>Open Vcation <span aria-hidden="true">↗</span></Link>
        </div>
      </nav>
    </header>
  );
}
