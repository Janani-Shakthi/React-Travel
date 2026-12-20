import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const closeMenu = () => setMenuOpen(false);

  const isHowItWorks = location.pathname === '/' && location.hash === '#how-it-works';
  const isHome = location.pathname === '/' && !isHowItWorks;
  const isExplore = location.pathname === '/explore' || location.pathname.startsWith('/explore/');

  return (
    <header className="site-header">
      <nav className="nav-shell" aria-label="Main navigation">
        <Link className="brand" to="/" onClick={closeMenu} aria-label="Vcation home"><span>Vcation</span></Link>
        <button className="menu-toggle" type="button" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><span /><span /><span /></button>
        <div className={\`nav-links \${menuOpen ? 'is-open' : ''}\`}>
          <Link to="/" end className={isHome ? 'active' : ''} aria-current={isHome ? 'page' : undefined} onClick={closeMenu}>Home</Link>
          <Link to="/explore" className={isExplore ? 'active' : ''} aria-current={isExplore ? 'page' : undefined} onClick={closeMenu}>Explore</Link>
          <Link to="/#how-it-works" className={isHowItWorks ? 'active' : ''} aria-current={isHowItWorks ? 'location' : undefined} onClick={closeMenu}>How it works</Link>
          <Link to="/app/dashboard" onClick={closeMenu}>Sign in</Link>
          <Link className="nav-login" to="/app/dashboard" onClick={closeMenu}>Open Vcation <span aria-hidden="true">↗</span></Link>
        </div>
      </nav>
    </header>
  );
}
