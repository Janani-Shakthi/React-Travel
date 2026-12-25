# Vcation

**Discover places. Plan journeys. Manage budgets. Keep memories.**

Vcation is a travel-planning portfolio project with a React frontend and a Java Spring Boot REST API.

## Live portfolio demo

**[Open Vcation](https://janani-shakthi.github.io/React-Travel/)**

Choose **Explore with a demo profile** on the sign-in screen. No registration, password or backend account is required.

The browser demo starts with sample trips, an itinerary, expenses and saved places so visitors can try the workspace immediately. Demo changes are stored in that browser only; they do not sync across devices or visitors. The Profile page can clear the local demo data.

## Screenshots

### Vcation website

<p align="center">
  <img src="docs/images/vcation-showcase.jpg" alt="Vcation travel website showcase featuring the homepage, destination discovery and travel planning sections" width="100%" />
</p>

### Travel workspace

The workspace brings trips, budgets and expenses together in one place.

<p align="center">
  <img src="docs/images/workspace-overview.png.png" alt="Vcation workspace overview dashboard" width="100%" />
</p>

<p align="center">
  <img src="docs/images/my-trips.png" alt="Vcation My Trips page showing upcoming and completed trips" width="100%" />
</p>

<p align="center">
  <img src="docs/images/budget-expenses.png" alt="Vcation budget and expenses dashboard with spending summary and expense list" width="100%" />
</p>

See [DEMO_GUIDE.md](./DEMO_GUIDE.md) for a short interviewer walkthrough, [docs/PROJECT_HANDOVER.md](./docs/PROJECT_HANDOVER.md) for architecture, schema and API details, and [docs/TEST_CHECKLIST.md](./docs/TEST_CHECKLIST.md) for the full manual verification checklist.

**Latest local full-stack verification:** [docs/LOCAL_VERIFICATION_2026-12-25.md](./docs/LOCAL_VERIFICATION_2026-12-25.md) records the Windows setup and the login/logout, refresh, budget-edit, itinerary-edit and expense-edit workflows manually verified on 25 December 2026.

For Windows users without Docker Desktop, follow [docs/WINDOWS_LOCAL_SETUP.md](./docs/WINDOWS_LOCAL_SETUP.md) to install/check MySQL Server, run Spring Boot locally and exercise the APIs. For the already-configured Windows machine, [docs/WINDOWS_DAILY_STARTUP.md](./docs/WINDOWS_DAILY_STARTUP.md) is the shorter day-to-day startup guide.

## Features

### Explore
- Responsive landing page and destination discovery.
- Search and category filters.
- A dedicated How it works walkthrough and clickable destination detail pages.

### Travel workspace
- Browser demo mode, plus optional connected-account mode when an API URL is configured.
- Dashboard and trip overview.
- Create, edit, duplicate, complete and delete trips.
- Generate itinerary previews, edit activities, save versions and activate a previous version.
- Trip budgets and expense tracking.
- Saved places and travel preferences.
- Travel Wrapped recap with print/save.

### Java API
- Account registration and sign-in.
- BCrypt password hashing and signed bearer access tokens.
- User-owned trip, itinerary, expense, saved-place and profile endpoints.
- MySQL persistence through Spring Data JPA.
- Rule-based itinerary fallback that works without an AI API key.
- Health endpoint and automated tests.

## Technology

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router |
| Backend | Java 25, Spring Boot 4.2, Spring Web MVC |
| API security | Spring Security, BCrypt, signed bearer tokens |
| Persistence | Spring Data JPA, MySQL 8 |
| Local environment | Docker Compose or manual Windows setup |
| Public demo | GitHub Pages |

## Run the frontend demo locally

Requirements: Node.js 22 or newer.

```bash
npm ci
npm start
```

Open `http://localhost:3000/React-Travel`. Leave `REACT_APP_API_BASE_URL` unset to use browser demo mode. No database or cloud account is needed for this preview.

## Run the full stack locally

Requirements: Docker Desktop with Docker Compose, or Java 25 + Maven + MySQL 8 for manual Windows setup.

### Docker Compose

1. Copy `.env.example` to `.env`.
2. Replace the example MySQL passwords and token secret with strong local-only values.
3. Start the database and API:

```bash
docker compose up --build
```

4. Check the API health endpoint at `http://localhost:8080/api/v1/health`.
5. To run React against the local API, create `.env.local` in the repository root:

```env
REACT_APP_API_BASE_URL=http://localhost:8080
```

Then run `npm start`. Register a test account and use fictional details. The API stores account-owned records in MySQL.

To stop the local stack:

```bash
docker compose down
```

To remove the local demo database volume as well (destructive):

```bash
docker compose down -v
```

### Manual Windows setup

Follow [docs/WINDOWS_LOCAL_SETUP.md](./docs/WINDOWS_LOCAL_SETUP.md). The verified local Windows machine uses port 8081 for Spring Boot because port 8080 is occupied; the API port is configurable.

## Deployment

The public React demo is deployed through GitHub Pages when changes are pushed to `main`. The workflow builds the frontend and publishes the static site.

The public demo is intentionally browser-only unless the GitHub Actions repository variable `VCATION_API_BASE_URL` is explicitly configured. The Java API and MySQL stack are provided for local demonstration; they are not hosted in a paid cloud VM.

For the current deployment steps and boundaries, see [DEPLOYMENT.md](./DEPLOYMENT.md).

## Optional AI and email features

AI itinerary generation is disabled by default. When disabled, the deterministic rule-based itinerary preview is used. Enabling a hosted AI provider may incur separate usage charges; it is not required for the portfolio demo. Keep any provider key on the backend only.

Password-reset email delivery is also disabled until SMTP settings are supplied. The demo does not require SMTP or an AI key.

## Demo boundaries

- Browser-demo records live in local storage in the current browser; they are not shared or backed by a server.
- The connected-account API mode requires a separately deployed API and database.
- Itinerary content is a planning suggestion, not verified live travel research. Prices, hours, safety and availability must be checked independently.
- This is a portfolio/demo project, not a production travel-booking platform.

## Security

Do not commit `.env`, database credentials, token secrets, SSH private keys or API keys. Use fictional test data for the demo.

## Project ownership

Vcation is an independently developed portfolio project by Janani Shakthi. No open-source license is granted for reuse or redistribution of the original project source or design. Third-party libraries, frameworks and assets remain subject to their respective terms and licenses. Please contact the author before reusing original project work.
