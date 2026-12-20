import coast from '../assets/A.jpg';
import japan from '../assets/J.jpg';
import paris from '../assets/B.jpg';
import mountain from '../assets/C.jpg';
import venice from '../assets/D.jpg';
import resort from '../assets/E.jpg';
import island from '../assets/F.jpg';
import desert from '../assets/G.jpg';
import forest from '../assets/H.jpg';
import village from '../assets/I.jpg';

export const places = [
  {
    slug: 'ha-long-bay',
    name: 'Ha Long Bay',
    country: 'Vietnam',
    category: 'Nature',
    image: coast,
    description: 'Drift between dramatic limestone islands.',
    tagline: 'A seascape shaped by time and tide.',
    overview: 'Ha Long Bay is known for its emerald water and towering limestone formations. It is a place for slow boat journeys, quiet viewpoints and taking in the scale of the landscape.',
    highlights: ['Cruise among limestone islands', 'Explore caves and sheltered coves', 'Watch the light change over the bay', 'Leave time for a quiet waterfront meal'],
    bestFor: 'Nature lovers, photography, scenic boat trips and relaxed escapes.',
    planningNote: 'Check seasonal weather, cruise routes and current visitor arrangements before travelling.'
  },
  {
    slug: 'kyoto',
    name: 'Kyoto',
    country: 'Japan',
    category: 'Culture',
    image: japan,
    description: 'Find quiet moments among timeless streets.',
    tagline: 'Tradition, neighbourhoods and thoughtful little discoveries.',
    overview: 'Kyoto rewards an unhurried visit. Historic lanes, gardens, temples, markets and neighbourhood cafés make it easy to build a trip around a few meaningful stops rather than rushing across the city.',
    highlights: ['Walk through traditional neighbourhoods', 'Visit a garden or temple', 'Explore local food markets', 'Make time for a relaxed evening stroll'],
    bestFor: 'Culture, food, photography, history and slow travel.',
    planningNote: 'Check temple opening hours, seasonal crowd levels, transport routes and local etiquette.'
  },
  {
    slug: 'paris',
    name: 'Paris',
    country: 'France',
    category: 'City breaks',
    image: paris,
    description: 'Art, cafés and long evening walks.',
    tagline: 'A city best explored one neighbourhood at a time.',
    overview: 'Paris brings together museums, architecture, riverside walks, cafés and distinct neighbourhoods. A flexible plan leaves room for a gallery visit, a market stop and a long walk through the streets.',
    highlights: ['Choose one museum or gallery', 'Explore a neighbourhood on foot', 'Enjoy a riverside walk', 'Pause at a local café or market'],
    bestFor: 'Art, architecture, food, shopping and city breaks.',
    planningNote: 'Book popular museums where required and verify transport schedules and attraction hours.'
  },
  {
    slug: 'dolomites',
    name: 'Dolomites',
    country: 'Italy',
    category: 'Adventure',
    image: mountain,
    description: 'Mountain views made for the outdoors.',
    tagline: 'Big mountain scenery and days spent outside.',
    overview: 'The Dolomites offer dramatic peaks, mountain villages and outdoor routes for different experience levels. The right base and season make a big difference, so plan around the activities you enjoy most.',
    highlights: ['Choose a trail suited to your ability', 'Explore a mountain village', 'Take in a scenic viewpoint', 'Keep a weather-flexible day in the plan'],
    bestFor: 'Hiking, mountain scenery, photography and outdoor adventure.',
    planningNote: 'Check trail conditions, lift operations, weather alerts and local transport before setting out.'
  },
  {
    slug: 'venice',
    name: 'Venice',
    country: 'Italy',
    category: 'City breaks',
    image: venice,
    description: 'Wander canals and colourful old streets.',
    tagline: 'A maze of canals, quiet corners and memorable walks.',
    overview: 'Venice is made for exploring on foot and by water. Beyond the best-known landmarks, smaller lanes, bridges and neighbourhood squares make the city feel different at every turn.',
    highlights: ['Walk through quieter neighbourhoods', 'Explore a canal-side route', 'Visit a cultural landmark', 'Take time for a local meal'],
    bestFor: 'Architecture, culture, photography and romantic city breaks.',
    planningNote: 'Check current access rules, visitor guidance, vaporetto routes and attraction reservations.'
  },
  {
    slug: 'amalfi-coast',
    name: 'Amalfi Coast',
    country: 'Italy',
    category: 'Beach',
    image: resort,
    description: 'Sea views and slow coastal days.',
    tagline: 'Coastal villages, winding roads and sea-facing pauses.',
    overview: 'The Amalfi Coast is known for its steep coastal scenery and villages overlooking the water. A good itinerary keeps travel between stops realistic and leaves room to enjoy each place.',
    highlights: ['Explore a coastal village', 'Find a sea-view walking route', 'Plan a relaxed beach or boat day', 'Try regional food'],
    bestFor: 'Coastal escapes, scenic drives, food and relaxed itineraries.',
    planningNote: 'Verify ferry and bus schedules, seasonal services, road conditions and beach access.'
  },
  {
    slug: 'tropical-islands',
    name: 'Tropical Islands',
    country: 'Southeast Asia',
    category: 'Beach',
    image: island,
    description: 'Clear water and a slower rhythm.',
    tagline: 'A little breathing room beside warm, clear water.',
    overview: 'A tropical island break can be as active or as restful as you like. Build the days around a few activities, plenty of downtime and responsible ways to enjoy the coastline.',
    highlights: ['Choose a quiet stretch of beach', 'Plan a snorkelling or boat outing', 'Explore a local village', 'Leave an afternoon open'],
    bestFor: 'Beach time, relaxed travel, swimming and nature.',
    planningNote: 'Check local marine guidance, weather, sea conditions and responsible tour operators.'
  },
  {
    slug: 'desert-arch',
    name: 'Desert Arch',
    country: 'United States',
    category: 'Adventure',
    image: desert,
    description: 'Wide-open landscapes and red rock.',
    tagline: 'Open skies, sculpted rock and a sense of scale.',
    overview: 'Desert landscapes invite early starts, scenic drives and carefully planned walks. Choose routes that fit your ability and allow time for heat, distance and changing conditions.',
    highlights: ['Visit a signed scenic viewpoint', 'Choose a suitable walking route', 'Photograph the landscape in softer light', 'Plan water and rest stops'],
    bestFor: 'Road trips, geology, photography and outdoor exploration.',
    planningNote: 'Check park alerts, permits, heat advisories, water availability and route conditions.'
  },
  {
    slug: 'rainforest-falls',
    name: 'Rainforest Falls',
    country: 'Costa Rica',
    category: 'Nature',
    image: forest,
    description: 'Lush trails and hidden waterfalls.',
    tagline: 'A green escape filled with the sounds of the forest.',
    overview: 'Rainforest areas are rich in plant and animal life, with trails that can lead to streams, viewpoints and waterfalls. A guided or well-marked route can help make the visit more rewarding.',
    highlights: ['Walk a marked rainforest trail', 'Look for local wildlife from a respectful distance', 'Visit a waterfall viewpoint', 'Support a local guide or conservation project'],
    bestFor: 'Wildlife, nature walks, photography and eco-conscious travel.',
    planningNote: 'Check trail access, rainfall, river conditions, park rules and local guide advice.'
  },
  {
    slug: 'burano',
    name: 'Burano',
    country: 'Italy',
    category: 'Culture',
    image: village,
    description: 'Colourful lanes beside the water.',
    tagline: 'Bright façades, small canals and a slower island rhythm.',
    overview: 'Burano is a colourful island in the Venetian Lagoon, known for its vivid streets and traditional craft heritage. It makes a lovely slower-paced visit alongside a wider Venice itinerary.',
    highlights: ['Wander the colourful streets respectfully', 'Learn about local lace-making heritage', 'Enjoy a waterside lunch', 'Explore the lagoon at an easy pace'],
    bestFor: 'Photography, local craft, culture and gentle day trips.',
    planningNote: 'Check vaporetto schedules and allow time for the return journey to Venice.'
  }
];
