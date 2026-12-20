import { Link } from 'react-router-dom';
import {
  FiArrowRight, FiArrowUpRight, FiBookmark, FiCalendar,
  FiCompass, FiDollarSign, FiMapPin, FiShield, FiUser
} from 'react-icons/fi';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import coast from '../assets/A.jpg';
import paris from '../assets/B.jpg';
import mountains from '../assets/C.jpg';
import venice from '../assets/D.jpg';
import amalfi from '../assets/E.jpg';
import rainforest from '../assets/H.jpg';
import village from '../assets/I.jpg';
import kyoto from '../assets/J.jpg';

const steps = [
  {
    number: '01',
    label: 'START WITH A PLACE',
    title: 'Discover somewhere that feels like you.',
    description: 'Browse the Explore collection, search by destination or country, and narrow the list by travel style. Open a destination card to read a little more before you decide.',
    points: ['Search and filter destinations', 'Open a destination overview', 'Keep an idea for a future trip'],
    image: coast,
    imageAlt: 'Limestone islands and calm water at Ha Long Bay',
    icon: FiCompass,
    imageNote: 'FIND A PLACE TO BEGIN'
  },
  {
    number: '02',
    label: 'GIVE THE IDEA A SHAPE',
    title: 'Create a trip around your dates and details.',
    description: 'Add a destination, choose your dates, set the number of travellers and pick the interests that matter to you. Add a starting point and a budget when you are ready.',
    points: ['Set dates and traveller count', 'Choose trip type and interests', 'Add a starting location and budget'],
    image: paris,
    imageAlt: 'Paris city rooftops and streets',
    icon: FiCalendar,
    imageNote: 'MAKE THE PLAN YOURS'
  },
  {
    number: '03',
    label: 'BUILD A FLEXIBLE PLAN',
    title: 'Turn your trip into a day-by-day itinerary.',
    description: 'Generate a starter itinerary, then edit activity titles and notes to suit your pace. Save your changes as a new version and switch between saved versions whenever your plan changes.',
    points: ['Generate a rule-based itinerary preview', 'Edit activities and notes', 'Save and activate itinerary versions'],
    image: kyoto,
    imageAlt: 'Traditional Kyoto street and architecture',
    icon: FiMapPin,
    imageNote: 'PLAN ONE DAY AT A TIME'
  },
  {
    number: '04',
    label: 'KEEP THE NUMBERS CLEAR',
    title: 'Track spending without losing the bigger picture.',
    description: 'Set a trip budget and record expenses by category. Vcation brings the amounts together so you can see what has been spent and what remains.',
    points: ['Set or update a trip budget', 'Record and categorise expenses', 'Review totals and remaining budget'],
    image: amalfi,
    imageAlt: 'Amalfi coast and colourful seaside buildings',
    icon: FiDollarSign,
    imageNote: 'KNOW WHERE THE BUDGET GOES'
  },
  {
    number: '05',
    label: 'SAVE WHAT INSPIRES YOU',
    title: 'Keep favourite places and preferences close.',
    description: 'Save destinations, stays, restaurants and activities for later. Update your travel style, preferred pace and interests so your workspace reflects the way you like to travel.',
    points: ['Save places with a note and category', 'Search and organise saved places', 'Update your travel preferences'],
    image: village,
    imageAlt: 'Colourful village beside a quiet canal',
    icon: FiBookmark,
    imageNote: 'KEEP GOOD IDEAS CLOSE'
  }
];

function HowItWorks() {
  return (
    <>
      <Navbar />
      <main className="how-page">
        <section className="how-page-hero page-width">
          <div className="how-page-hero-copy">
            <span className="eyebrow">A CLEARER WAY TO PLAN</span>
            <p className="how-page-kicker">THE VCATION GUIDE · 5 SIMPLE STEPS</p>
            <h1>From “somewhere<br />someday” to <em>your next trip.</em></h1>
            <p className="how-page-lead">Vcation brings destination inspiration, trip details, flexible itineraries and travel spending into one thoughtfully organised space.</p>
            <div className="how-page-hero-actions">
              <Link className="button button-green" to="/explore">Explore destinations <FiArrowUpRight /></Link>
              <a className="how-text-link" href="#the-process">See how it works <FiArrowRight /></a>
            </div>
            <div className="how-page-proof">
              <span><FiCompass /> Discover</span>
              <span><FiCalendar /> Plan</span>
              <span><FiBookmark /> Keep track</span>
            </div>
          </div>
          <div className="how-page-collage" aria-label="Travel destination photographs">
            <div className="how-collage-large"><img src={mountains} alt="Mountain landscape" /><span>MAKE ROOM TO WANDER</span></div>
            <div className="how-collage-small how-collage-top"><img src={venice} alt="Venice canal" /></div>
            <div className="how-collage-small how-collage-bottom"><img src={rainforest} alt="Lush rainforest" /></div>
            <div className="how-collage-stamp"><strong>01—05</strong><span>YOUR JOURNEY<br />TAKES SHAPE</span></div>
          </div>
        </section>

        <section className="how-process-section" id="the-process">
          <div className="page-width">
            <div className="how-section-heading">
              <div>
                <span className="eyebrow">THE JOURNEY, STEP BY STEP</span>
                <h2>One place for the<br /><em>whole planning rhythm.</em></h2>
              </div>
              <p>Start with a spark of inspiration. Add the details as they become clear. Your plan can evolve along the way.</p>
            </div>
            <div className="how-step-list">
              {steps.map((step) => {
                const Icon = step.icon;
                return (
                  <article className="how-step-row" key={step.number}>
                    <div className="how-step-copy">
                      <div className="how-step-meta"><span>{step.number}</span><span>{step.label}</span></div>
                      <div className="how-step-icon"><Icon /></div>
                      <h3>{step.title}</h3>
                      <p>{step.description}</p>
                      <ul>{step.points.map(point => <li key={point}>{point}</li>)}</ul>
                    </div>
                    <div className="how-step-image">
                      <img src={step.image} alt={step.imageAlt} loading="lazy" />
                      <span>{step.imageNote}</span>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="how-account-section page-width">
          <div className="how-account-intro">
            <span className="eyebrow">YOUR SPACE, YOUR WAY</span>
            <h2>Your plans should feel<br /><em>like they belong to you.</em></h2>
            <p>Vcation includes a public browser preview and a connected account mode. The experience depends on which version you are using.</p>
          </div>
          <div className="how-account-cards">
            <article>
              <div className="how-account-icon"><FiUser /></div>
              <span className="eyebrow">PUBLIC PORTFOLIO PREVIEW</span>
              <h3>Try the experience</h3>
              <p>The GitHub Pages demo includes sample trips and lets you explore the interface. Changes are stored in that browser only.</p>
            </article>
            <article>
              <div className="how-account-icon"><FiShield /></div>
              <span className="eyebrow">CONNECTED ACCOUNT MODE</span>
              <h3>Work with your own data</h3>
              <p>When connected to the Vcation API, registration, sign-in and travel records use account-specific backend storage.</p>
            </article>
          </div>
        </section>

        <section className="how-final-cta page-width">
          <div className="how-final-image"><img src={coast} alt="A peaceful coastal destination" loading="lazy" /></div>
          <div className="how-final-copy">
            <span className="eyebrow eyebrow-light">READY WHEN YOU ARE</span>
            <h2>Your next idea<br />deserves a <em>little space.</em></h2>
            <p>Find a destination, start a trip and let the details fall into place one step at a time.</p>
            <Link className="button button-light" to="/explore">Start exploring <FiArrowUpRight /></Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default HowItWorks;
