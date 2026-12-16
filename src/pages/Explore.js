import { useMemo, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import coast from '../assets/1.jpg';
import japan from '../assets/img.jpg';
import paris from '../assets/3.jpg';
import mountain from '../assets/4.jpg';
import venice from '../assets/5.jpg';
import resort from '../assets/6.jpg';
import island from '../assets/8.jpg';
import desert from '../assets/9.jpg';
import forest from '../assets/10.jpg';
import village from '../assets/11.jpg';

const places = [
  { name: 'Ha Long Bay', country: 'Vietnam', category: 'Nature', image: coast, description: 'Drift between dramatic limestone islands.' },
  { name: 'Kyoto', country: 'Japan', category: 'Culture', image: japan, description: 'Find quiet moments among timeless streets.' },
  { name: 'Paris', country: 'France', category: 'City breaks', image: paris, description: 'Art, cafés and long evening walks.' },
  { name: 'Dolomites', country: 'Italy', category: 'Adventure', image: mountain, description: 'Mountain views made for the outdoors.' },
  { name: 'Venice', country: 'Italy', category: 'City breaks', image: venice, description: 'Wander canals and colourful old streets.' },
  { name: 'Amalfi Coast', country: 'Italy', category: 'Beach', image: resort, description: 'Sea views and slow coastal days.' },
  { name: 'Tropical Islands', country: 'Southeast Asia', category: 'Beach', image: island, description: 'Clear water and a slower rhythm.' },
  { name: 'Desert Arch', country: 'United States', category: 'Adventure', image: desert, description: 'Wide-open landscapes and red rock.' },
  { name: 'Rainforest Falls', country: 'Costa Rica', category: 'Nature', image: forest, description: 'Lush trails and hidden waterfalls.' },
  { name: 'Burano', country: 'Italy', category: 'Culture', image: village, description: 'Colourful lanes beside the water.' },
];
const categories = ['All places', 'Nature', 'Culture', 'City breaks', 'Adventure', 'Beach'];

export default function Explore() {
  const [category, setCategory] = useState('All places');
  const [query, setQuery] = useState('');
  const filteredPlaces = useMemo(() => places.filter(place => {
    const matchesCategory = category === 'All places' || place.category === category;
    const searchText = `${place.name} ${place.country} ${place.description}`.toLowerCase();
    return matchesCategory && searchText.includes(query.toLowerCase().trim());
  }), [category, query]);

  return <><Navbar /><main className="explore-page page-width">
    <div className="explore-heading"><span className="eyebrow">THE WORLD, OPEN-ENDED</span><h1>Find a place<br /><em>to feel somewhere.</em></h1><p>A little inspiration for wherever your curiosity leads next.</p></div>
    <label className="explore-search"><span aria-hidden="true">⌕</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search destinations or countries" aria-label="Search destinations or countries" />{query && <button type="button" onClick={() => setQuery('')}>Clear</button>}</label>
    <div className="filter-row" role="group" aria-label="Filter destinations by category">{categories.map(item => <button key={item} type="button" className={`filter-chip ${category === item ? 'selected' : ''}`} onClick={() => setCategory(item)} aria-pressed={category === item}>{item}</button>)}</div>
    <div className="explore-results"><p>{filteredPlaces.length} {filteredPlaces.length === 1 ? 'place' : 'places'} to explore</p><span>Curated inspiration</span></div>
    {filteredPlaces.length ? <div className="destination-grid explore-grid">{filteredPlaces.map((place, index) => <article className="destination-card" key={place.name}><div className="destination-photo"><img src={place.image} alt={`${place.name}, ${place.country}`} loading="lazy"/><span className="photo-number">{String(index + 1).padStart(2, '0')}</span></div><div className="destination-meta"><span>{place.category}</span><span>{place.country}</span></div><h3>{place.name}</h3><p>{place.description}</p></article>)}</div> : <div className="empty-results"><span>⌕</span><h2>No places found</h2><p>Try another search or choose a different category.</p><button className="button button-green" onClick={() => { setQuery(''); setCategory('All places'); }}>Clear filters</button></div>}
    <section className="collections-preview"><span className="eyebrow">A DIFFERENT WAY TO EXPLORE</span><h2>Travel Collections</h2><div className="collection-pills"><span>Weekend Escapes</span><span>Hidden Gems</span><span>Nature Retreats</span><span>Budget Adventures</span></div></section>
  </main><Footer /></>;
}
