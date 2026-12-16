# Vcation

**Discover places. Plan journeys. Manage budgets. Keep memories.**

Vcation is a travel planning portfolio project built with React, Java, Spring Boot and MySQL.

## Current project status

This repository contains two related parts:

### Frontend

- Responsive public landing page and destination discovery page.
- Search and category filtering for destination inspiration.
- Interactive workspace preview with a browser-local demo profile.
- Trip creation/editing, trip status, itinerary draft and saved versions.
- Expense tracking and category spending breakdown.
- Saved places, travel preferences and Travel Wrapped recap.
- The public GitHub Pages site runs the frontend in browser-demo mode. Demo data stays in the current browser and is not shared between devices or users.

### Backend API

- Spring Boot 4.2 / Java 25 API source under `backend/`.
- MySQL persistence via Spring Data JPA.
- BCrypt password hashing and signed bearer access tokens.
- User-scoped endpoints for trips, itinerary versions, expenses, saved places and profile data.
- Rule-based itinerary generation with clear availability/pricing caveats.

The frontend demo is not yet connected to a hosted API. The backend source needs to be configured with a MySQL database and deployed before the app can provide persistent multi-device accounts.

## Run the frontend locally

Requirements: Node.js and npm.

```bash
npm install
npm start
```

Open `http://localhost:3000/React-Travel/` when using the GitHub Pages base path locally, or follow the local address printed by React.

Create the production bundle with `npm run build`. Publish the current frontend to GitHub Pages with `npm run deploy`.

## Run the backend locally

Requirements: JDK 25, Maven 3.6.3+, and MySQL 8+.

1. Create a MySQL database named `vcation`.
2. Set `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `VCATION_TOKEN_SECRET`, and `VCATION_ALLOWED_ORIGINS`.
3. From `backend/`, run `mvn spring-boot:run`.
4. Check `http://localhost:8080/api/v1/health`.

See [backend/README.md](backend/README.md) for the endpoints and security configuration.

## Roadmap and external integrations not included yet

Email verification and password reset delivery, Google OAuth, external AI itinerary provider, live travel prices/hours, image/receipt object storage, real production backend deployment, and browser-demo-to-API integration still require credentials, provider decisions, testing and deployment configuration.

## Brand and media notes

The approved master Vcation logo asset has not yet been added; the text wordmark remains temporary until the approved asset is supplied. Destination photography is carried over from the starter project; original source/licence information must be verified before production use.

## Security note

Do not put database passwords, token secrets or API keys in this repository. Rotate any secrets accidentally committed. The local token secret is for development only.
