const pad = value => String(value).padStart(2, '0');

function dateOffset(days) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function isoNow() {
  return new Date().toISOString();
}

/**
 * First-run sample content for the public browser demo.
 * It is deliberately fictional and is stored only in this browser.
 * Existing user data is never replaced by this factory.
 */
export function createDemoData() {
  const kyotoId = 'demo-trip-kyoto';
  const pondicherryId = 'demo-trip-pondicherry';

  return {
    demoSeeded: true,
    trips: [
      {
        id: kyotoId,
        name: 'A thoughtful week in Kyoto',
        destination: 'Kyoto',
        startDate: dateOffset(35),
        endDate: dateOffset(40),
        travellers: 2,
        tripType: 'Leisure',
        startingLocation: 'Chennai',
        interests: ['Culture', 'Food', 'Photography'],
        budget: 85000,
        currency: 'INR',
        status: 'UPCOMING',
        createdAt: isoNow()
      },
      {
        id: pondicherryId,
        name: 'A coastal weekend',
        destination: 'Pondicherry',
        startDate: dateOffset(-70),
        endDate: dateOffset(-68),
        travellers: 2,
        tripType: 'Leisure',
        startingLocation: 'Chennai',
        interests: ['Beach', 'Food', 'Relaxation'],
        budget: 18000,
        currency: 'INR',
        status: 'COMPLETED',
        createdAt: isoNow()
      }
    ],
    expenses: [
      {
        id: 'demo-expense-kyoto-flight',
        tripId: kyotoId,
        category: 'Transport',
        description: 'Return flight estimate',
        amount: 14500,
        currency: 'INR',
        date: dateOffset(-2)
      },
      {
        id: 'demo-expense-kyoto-stay',
        tripId: kyotoId,
        category: 'Stay',
        description: 'First-night stay deposit',
        amount: 6500,
        currency: 'INR',
        date: dateOffset(-1)
      },
      {
        id: 'demo-expense-pondy-stay',
        tripId: pondicherryId,
        category: 'Stay',
        description: 'Guesthouse for two nights',
        amount: 5200,
        currency: 'INR',
        date: dateOffset(-70)
      },
      {
        id: 'demo-expense-pondy-food',
        tripId: pondicherryId,
        category: 'Food',
        description: 'Cafés and local meals',
        amount: 1850,
        currency: 'INR',
        date: dateOffset(-69)
      },
      {
        id: 'demo-expense-pondy-ride',
        tripId: pondicherryId,
        category: 'Transport',
        description: 'Local travel',
        amount: 950,
        currency: 'INR',
        date: dateOffset(-68)
      }
    ],
    savedPlaces: [
      {
        id: 'demo-place-arashiyama',
        name: 'Arashiyama Bamboo Grove',
        country: 'Kyoto, Japan',
        category: 'Destination',
        note: 'A peaceful morning walk',
        image: '',
        createdAt: isoNow()
      },
      {
        id: 'demo-place-nishiki',
        name: 'Nishiki Market',
        country: 'Kyoto, Japan',
        category: 'Restaurant',
        note: 'Explore local food stalls',
        image: '',
        createdAt: isoNow()
      },
      {
        id: 'demo-place-paradise',
        name: 'Paradise Beach',
        country: 'Pondicherry, India',
        category: 'Activity',
        note: 'Keep this for a relaxed day',
        image: '',
        createdAt: isoNow()
      }
    ],
    itineraries: {
      [kyotoId]: [
        {
          id: 'demo-itinerary-kyoto-v1',
          version: 1,
          title: 'A gentle introduction to Kyoto',
          source: 'Sample itinerary for demonstration',
          destination: 'Kyoto',
          active: true,
          savedAt: isoNow(),
          days: [
            {
              day: 1,
              date: dateOffset(35),
              activities: [
                { time: 'Morning', title: 'Walk through Higashiyama', detail: 'Take a relaxed walk through the historic streets and pause for photographs.' },
                { time: 'Afternoon', title: 'Explore a local market', detail: 'Try a few regional snacks and browse small shops.' },
                { time: 'Evening', title: 'Enjoy a riverside stroll', detail: 'Keep the evening open for dinner and an unhurried walk.' }
              ]
            },
            {
              day: 2,
              date: dateOffset(36),
              activities: [
                { time: 'Morning', title: 'Visit a garden or temple', detail: 'Choose one nearby place and leave enough time to explore.' },
                { time: 'Afternoon', title: 'Discover Nishiki Market', detail: 'Explore local ingredients and food stalls.' },
                { time: 'Evening', title: 'Explore Gion', detail: 'Walk respectfully through the neighbourhood and enjoy the atmosphere.' }
              ]
            },
            {
              day: 3,
              date: dateOffset(37),
              activities: [
                { time: 'Morning', title: 'Explore Arashiyama', detail: 'Start early and enjoy the riverside scenery at a relaxed pace.' },
                { time: 'Afternoon', title: 'Visit a nearby garden', detail: 'Choose one garden or cultural site rather than rushing between stops.' },
                { time: 'Evening', title: 'Try a neighbourhood dinner spot', detail: 'Keep the evening flexible and check local opening times.' }
              ]
            },
            {
              day: 4,
              date: dateOffset(38),
              activities: [
                { time: 'Morning', title: 'Discover a quieter temple area', detail: 'Take time to explore the grounds and surrounding streets.' },
                { time: 'Afternoon', title: 'Browse local craft shops', detail: 'Look for small workshops and locally made souvenirs.' },
                { time: 'Evening', title: 'Enjoy a slow evening walk', detail: 'Leave room for an unplanned stop or rest.' }
              ]
            },
            {
              day: 5,
              date: dateOffset(39),
              activities: [
                { time: 'Morning', title: 'Choose a favourite place to revisit', detail: 'Return to a place you enjoyed or explore a nearby neighbourhood.' },
                { time: 'Afternoon', title: 'Explore a museum or cultural space', detail: 'Check current hours and ticket requirements before visiting.' },
                { time: 'Evening', title: 'Plan a relaxed final dinner', detail: 'Keep the schedule open and enjoy the last full evening.' }
              ]
            },
            {
              day: 6,
              date: dateOffset(40),
              activities: [
                { time: 'Morning', title: 'Enjoy a final local breakfast', detail: 'Keep luggage and travel arrangements in mind.' },
                { time: 'Afternoon', title: 'Pick up last-minute essentials', detail: 'Allow enough time for your onward journey.' },
                { time: 'Evening', title: 'Departure or travel home', detail: 'Confirm departure details with your transport provider.' }
              ]
            }
          ]
        }
      ],
    },
    preferences: {
      style: 'Balanced',
      interests: ['Culture', 'Food', 'Nature'],
      pace: 'Balanced'
    }
  };
}
