import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div>
          <Link className="brand footer-brand" to="/"><span>Vcation</span></Link>
          <p>Make room for the places that stay with you.</p>
        </div>
        <div className="footer-links"><Link to="/explore">Explore destinations</Link><Link to="/#how-it-works">How it works</Link></div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} Vcation. A travel project in progress.</span><span>Built with curiosity and care.</span></div>
    </footer>
  );
}
