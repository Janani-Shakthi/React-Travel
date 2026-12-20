import { Link, Navigate, useParams } from 'react-router-dom';
import { FiArrowLeft, FiArrowUpRight, FiCheckCircle, FiMapPin } from 'react-icons/fi';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { places } from '../data/destinations';

export default function DestinationDetails() {
  const { slug } = useParams();
  const place = places.find(item => item.slug === slug);

  if (!place) return <Navigate to="/explore" replace />;

  return (
    <>
      <Navbar />
      <main className="destination-detail-page">
        <div className="page-width destination-detail-breadcrumb">
          <Link to="/explore"><FiArrowLeft /> All destinations</Link>
          <span>/</span>
          <span>{place.country}</span>
          <span>/</span>
          <strong>{place.name}</strong>
        </div>

        <section className="page-width destination-detail-hero">
          <img src={place.image} alt={\`\${place.name}, \${place.country}\`} />
          <div className="destination-detail-shade" />
          <div className="destination-detail-hero-copy">
            <span className="destination-detail-category">{place.category}</span>
            <p><FiMapPin /> {place.country}</p>
            <h1>{place.name}</h1>
            <span className="destination-detail-tagline">{place.tagline}</span>
          </div>
        </section>

        <div className="page-width destination-detail-content">
          <section className="destination-detail-main">
            <span className="eyebrow">GET TO KNOW THE PLACE</span>
            <h2>{place.tagline}</h2>
            <p className="destination-detail-overview">{place.overview}</p>

            <div className="destination-highlights">
              {place.highlights.map((highlight, index) => (
                <article key={highlight}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <strong>{highlight}</strong>
                </article>
              ))}
            </div>
          </section>

          <aside className="destination-detail-aside">
            <span className="eyebrow">A GOOD FIT FOR</span>
            <p>{place.bestFor}</p>
            <div className="destination-detail-note">
              <FiCheckCircle />
              <span>{place.planningNote}</span>
            </div>
            <Link className="button button-green destination-plan-button" to="/app/dashboard">
              Start planning <FiArrowUpRight />
            </Link>
            <Link className="destination-back-link" to="/explore">Browse all destinations</Link>
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}
