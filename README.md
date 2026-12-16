# Vcation

**Discover places. Plan journeys. Manage budgets. Keep memories.**

Vcation is a travel discovery and planning application being developed as a full-stack portfolio project.

## Current status

This repository currently contains the first frontend foundation:

- Responsive Vcation landing page
- Destination discovery page
- Category filters and destination search
- Travel Collections preview
- Reusable navigation and footer components
- React Router navigation
- Responsive desktop, tablet and mobile layouts

The full product is planned to include trip management, AI-assisted itinerary generation with a rule-based fallback, itinerary version history, budget and expense tracking, saved places and Travel Wrapped.

## Tech stack

- React 18
- React Router 6
- CSS
- Planned backend: Java and Spring Boot
- Planned database: MySQL

## Run locally

Requirements: Node.js and npm.

Run `npm install`, then `npm start`. The development server opens at `http://localhost:3000`.

Create a production build with `npm run build`.

## Project structure

- `src/assets/`: destination photography used by the current UI
- `src/components/`: shared navigation and footer
- `src/pages/`: Home and Explore pages
- `src/App.js`: application routes
- `src/index.js`: React entry point
- `src/Styles.css`: global design system and responsive styles

## Development roadmap

1. Frontend foundation and destination discovery
2. Authentication and user profile
3. Trip management
4. AI itinerary generation and version history
5. Budget and expense management
6. Saved places
7. Travel Wrapped
8. Backend integration, testing and public demo deployment

## Notes

- This is an actively developed portfolio project; not all planned features are implemented yet.
- Destination images currently carried over from the starter project need their original licence/source information verified before public production deployment.
- The approved master Vcation logo asset has not yet been added. The current wordmark is a temporary text treatment and must be replaced with the exact approved brand asset when supplied.
- No API keys or production credentials belong in this repository.

## Author

Janani S
