# Vcation — interview demo guide

## Public demo

Open the deployed React app:

https://janani-shakthi.github.io/React-Travel/

Choose **Explore with a demo profile** on the sign-in screen. No account or password is required.

The first browser-demo session starts with clearly labelled sample content:
- one upcoming Kyoto trip with a saved sample itinerary and pre-trip costs;
- one completed Pondicherry trip with recorded expenses;
- a few saved places and travel preferences.

The sample workspace is stored in the visitor's browser using local storage. It does not sync between visitors or devices. Visitors can create, edit, duplicate and delete demo records. The Profile page can clear the local demo data.

## Suggested 3-minute walkthrough

1. **Explore** — search destinations and filter by category.
2. **Workspace overview** — show the sample upcoming and completed trips.
3. **My Trips** — open a trip, duplicate it, edit it, or create a new one.
4. **Itineraries** — review the sample Kyoto plan, generate a starter itinerary, edit activities and save a new version.
5. **Budget & Expenses** — show the budget, category breakdown and expense CRUD.
6. **Saved Places** — add or remove a destination, stay, restaurant or activity.
7. **Travel Wrapped** — show the recap based on trips marked completed.
8. **Profile** — update preferences and explain the distinction between browser demo data and a connected account.

## Technical explanation

- React 18 and React Router power the client-side application.
- The Spring Boot 4.2 API uses Java 25, Spring Web MVC, Spring Security, Spring Data JPA and MySQL 8.
- The backend exposes versioned REST endpoints under `/api/v1`.
- The API supports account registration/login, BCrypt password hashing and signed bearer tokens.
- User-owned trips, itinerary versions, expenses, saved places and profile preferences are persisted through JPA repositories.
- The React client can run in browser-demo mode with no API URL, or connected-account mode when `REACT_APP_API_BASE_URL` points to a deployed API.
- Optional AI itinerary generation is disabled by default. The rule-based itinerary preview works without a paid AI key.

## Honest demo boundaries

- The public GitHub Pages link is the browser-only demo unless a backend URL has intentionally been configured.
- Browser-demo data is local to that browser; it is not a shared multi-user database.
- The Spring Boot + MySQL stack can be run locally with Docker Compose to demonstrate real persistence and API behavior.
- Sample itineraries are planning suggestions, not verified travel advice. Prices, availability, opening hours and safety information are not live.
- Password recovery email delivery and production-grade operational features are not part of this portfolio demo.

## Local full-stack demonstration

See the root `README.md` for Docker Compose setup. Use fictional test details only. Do not use real personal information in an interview demo.
