import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { places } from '../data/destinations';

const categories = ['All places', 'Nature', 'Culture', 'City breaks', 'Adventure', 'Beach'];

export default function Explore() {
  const [category, setCategory] = useState('All places');
  const [query, setQuery] = useState('');

  const filteredPlaces = useMemo(() => places.filter(place => {
    const matchesCategory = category === 'All places' || place.category === category;
    const searchText = \`\${place.name} \${place.country} \${place.description}\`.toLowerCase();
    return matchesCategory && searchText.includes(query.toLowerCase().trim());
  }), [category, query]);

  return (
    <>
      <Navbar />
      <main className="explore-page page-width">
        <div className="explore-heading">
          <span className="eyebrow">THE WORLD, OPEN-ENDED</span>
          <h1>Find a place<br /><em>to feel somewhere.</em></h1>
          <p>A little inspiration for wherever your curiosity leads next.</p>
        </div>

        <label className="explore-search">
          <span aria-hidden="true">⌕</span>
          <input
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search destinations or countries"
            aria-label="Search destinations or countries"
          />
          {query && <button type="button" onClick={() => setQuery('')}>Clear</button>}
        </label>

        <div className="filter-row" role="group" aria-label="Filter destinations by category">
          {categories.map(item => (
            <button
              key={item}
              type="button"
              className={\`filter-chip \${category === item ? 'selected' : ''}\`}
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="explore-results">
          <p>{filteredPlaces.length} {filteredPlaces.length === 1 ? 'place' : 'places'} to explore</p>
          <span>Curated inspiration</span>
        </div>

        {filteredPlaces.length ? (
          <div className="destination-grid explore-grid">
            {filteredPlaces.map((place, index) => (
              <article className="destination-card" key={place.slug}>
                <Link
                  className="destination-card-link"
                  to={\`/explore/\${place.slug}\`}
                  aria-label={\`View details for \${place.name}, \${place.country}\`}
                >
                  <div className="destination-photo">
                    <img src={place.image} alt={\`\${place.name}, \${place.country}\`} loading="lazy" />
                    <span className="photo-number">{String(index + 1).padStart(2, '0')}</span>
                  </div>
                  <div className="destination-meta">
                    <span>{place.category}</span>
                    <span>{place.country}</span>
                  </div>
                  <h3>{place.name}</h3>
                  <p>{place.description}</p>
                  <span className="destination-card-hint">Explore destination <span aria-hidden="true">↗</span></span>
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-results">
            <span>⌕</span>
            <h2>No places found</h2>
            <p>Try another search or choose a different category.</p>
            <button className="button button-green" onClick={() => { setQuery(''); setCategory('All places'); }}>Clear filters</button>
          </div>
        )}

        <section className="collections-preview">
          <span className="eyebrow">A DIFFERENT WAY TO EXPLORE</span>
          <h2>Travel Collections</h2>
          <div className="collection-pills">
            <span>Weekend Escapes</span>
            <span>Hidden Gems</span>
            <span>Nature Retreats</span>
            <span>Budget Adventures</span>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
