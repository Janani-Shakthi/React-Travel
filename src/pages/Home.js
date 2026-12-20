import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import coast from '../assets/1.jpg';
import japan from '../assets/img.jpg';
import paris from '../assets/3.jpg';
import mountain from '../assets/4.jpg';
import venice from '../assets/5.jpg';
import island from '../assets/8.jpg';
import howItWorks from '../assets/j7.jpg';

const destinations = [
  { slug: 'ha-long-bay', name: 'Ha Long Bay', country: 'Vietnam', tag: 'Nature', image: coast, note: 'Limestone cliffs and quiet water' },
  { slug: 'kyoto', name: 'Kyoto', country: 'Japan', tag: 'Culture', image: japan, note: 'Tradition around every corner' },
  { slug: 'paris', name: 'Paris', country: 'France', tag: 'City break', image: paris, note: 'A little romance, a lot to explore' },
  { slug: 'dolomites', name: 'Dolomites', country: 'Italy', tag: 'Adventure', image: mountain, note: 'Mountain air and open trails' },
];

function Home() {
  return (
    <>
      <Navbar />
      <main>
        <section className="hero-section">
          <div className="hero-image" role="img" aria-label="Scenic tropical coastline with islands" />
          <div className="hero-shade" />
          <div className="hero-content page-width">
            <span className="eyebrow eyebrow-light">YOUR NEXT CHAPTER STARTS SOMEWHERE</span>
            <h1>Go where your<br /><em>curiosity</em> takes you.</h1>
            <p>Discover places, shape meaningful journeys and keep every travel detail in one calm little space.</p>
            <div className="hero-actions"><Link className="button button-light" to="/explore">Explore destinations <span>↗</span></Link><Link className="text-link-light" to="/how-it-works">See how it works <span>↗</span></Link></div>
          </div>
          <div className="hero-caption"><span>01 / FIND YOUR SOMEWHERE</span><span>Thoughtful travel starts here</span></div>
        </section>

        <section className="search-section page-width" aria-label="Destination search preview">
          <div className="search-intro"><span className="eyebrow">A PLACE TO BEGIN</span><h2>Where would you<br />love to go?</h2></div>
          <Link to="/explore" className="search-card"><span className="search-icon" aria-hidden="true">⌕</span><span><strong>Find your next destination</strong><small>Browse places worth dreaming about</small></span><span className="search-arrow">↗</span></Link>
        </section>

        <section className="destinations-section section-pad page-width">
          <div className="section-heading"><div><span className="eyebrow">A LITTLE INSPIRATION</span><h2>Places that call<br />your name.</h2></div><Link className="underlined-link" to="/explore">Explore all places <span>↗</span></Link></div>
          <div className="destination-grid">
            {destinations.map((place, index) => <article className="destination-card" key={place.name}>
              <Link to={`/explore/${place.slug}`} className="destination-photo"><img src={place.image} alt={`${place.name}, ${place.country}`} loading="lazy" /><span className="photo-number">0{index + 1}</span></Link>
              <div className="destination-meta"><span>{place.tag}</span><span>{place.country}</span></div>
              <h3>{place.name}</h3><p>{place.note}</p>
            </article>)}
          </div>
        </section>

        <section className="collections-band">
          <div className="page-width collections-inner">
            <div><span className="eyebrow eyebrow-light">TRAVEL, YOUR WAY</span><h2>Not just places.<br /><em>Possibilities.</em></h2><p>From slow weekends to big adventures, find a collection that feels like you.</p><Link className="button button-outline" to="/explore">Find your kind of trip <span>↗</span></Link></div>
            <div className="collection-stack">
              <div className="collection-card collection-one" style={{ backgroundImage: `linear-gradient(90deg,rgba(15,35,29,.25),rgba(15,35,29,.05)),url(${venice})` }}><span>01</span><strong>Weekend escapes</strong><small>Short on time, big on feeling</small></div>
              <div className="collection-card collection-two" style={{ backgroundImage: `linear-gradient(90deg,rgba(15,35,29,.25),rgba(15,35,29,.05)),url(${island})` }}><span>02</span><strong>Hidden gems</strong><small>For the beautifully curious</small></div>
            </div>
          </div>
        </section>

        <section className="how-section section-pad page-width" id="how-it-works-preview">
          <div className="how-intro-grid">
            <div className="how-intro-copy">
              <span className="eyebrow">A SIMPLER WAY TO WANDER</span>
              <h2>Your journey,<br />a little more together.</h2>
              <p className="heading-note">Less juggling tabs. More looking forward to the journey. Vcation keeps the details together so you can focus on the experience.</p>
            </div>
            <div className="how-visual">
              <img src={howItWorks} alt="A peaceful coastal village ready to explore" loading="lazy" />
              <span className="how-visual-caption">MAKE SPACE FOR THE JOURNEY</span>
            </div>
          </div>
          <div className="steps-grid">
            <article><span className="step-number">01</span><div className="step-icon">⌖</div><h3>Discover</h3><p>Find destinations, experiences and ideas that spark your curiosity.</p></article>
            <article><span className="step-number">02</span><div className="step-icon">✳</div><h3>Plan</h3><p>Bring your dates, interests and itinerary ideas into one thoughtful plan.</p></article>
            <article><span className="step-number">03</span><div className="step-icon">♡</div><h3>Remember</h3><p>Keep track of your trip details, spending and favourite places.</p></article>
          </div>
          <div className="how-preview-action">
            <Link className="underlined-link" to="/how-it-works">Explore the full Vcation walkthrough <span>↗</span></Link>
          </div>
        </section>

        <section className="closing-cta page-width"><div><span className="eyebrow eyebrow-light">THE WORLD IS STILL OUT THERE</span><h2>Ready to find<br /><em>your somewhere?</em></h2></div><Link className="button button-light" to="/explore">Start exploring <span>↗</span></Link></section>
      </main>
      <Footer />
    </>
  );
}
export default Home;
