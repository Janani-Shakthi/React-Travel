# Vcation

**Discover places. Plan journeys. Manage budgets. Keep memories.**

Vcation is a travel planning application built with React, Java, Spring Boot and MySQL.

## What is implemented

### Public frontend
- Responsive landing page and Explore destination discovery.
- Destination search and category filters.
- GitHub Pages route-refresh support.

### Workspace
- Account sign-in / registration integration when an API base URL is configured; browser demo mode remains available otherwise.
- Dashboard and trip overview.
- Trip create, edit, complete and delete.
- Itinerary preview, editing, version history, activation and deletion.
- Budget and expense tracking.
- Saved places.
- Profile and travel preferences.
- Travel Wrapped recap with print/save.

### Backend API
- Spring Boot 4.2 / Java 25.
- MySQL persistence through Spring Data JPA.
- BCrypt password hashing and signed bearer tokens.
- User-owned trip, itinerary, expense, saved-place and profile APIs.
- Rule-based itinerary fallback and optional server-side OpenAI structured-output generation.
- Health endpoint and automated tests.

## Run the full stack locally

Requirements: Docker Desktop.

1. Copy `.env.example` to `.env`.
2. Replace the example MySQL passwords and token secret.
3. Run:

```bash
docker compose up --build
```

The API runs at `http://localhost:8080` and the health endpoint is `http://localhost:8080/api/v1/health`.

To run React locally against this API, create a local `.env.local` containing:

```env
REACT_APP_API_BASE_URL=http://localhost:8080
```

Then run `npm install` and `npm start`. The frontend will use real register/login and server-backed account data while the API is available.

To use the browser-only demo, leave `REACT_APP_API_BASE_URL` empty.

## Deploying the static frontend

The GitHub Pages workflow builds the React app and reads the Actions repository variable:

- `VCATION_API_BASE_URL`

Leave this variable unset to keep the public browser demo. Set it to the public HTTPS base URL of the deployed Spring Boot API to enable server-backed account mode.

The backend CORS variable `VCATION_ALLOWED_ORIGINS` must include `https://janani-shakthi.github.io`.

## Password recovery

Forgot-password recovery uses optional SMTP delivery. It is disabled until `VCATION_MAIL_ENABLED=true` and the SMTP host, username/password and verified sender address are configured on the backend. Reset tokens are one-time and expire after 30 minutes. The email service is not needed for the browser-only demo.

## Optional AI itinerary provider

The backend can use the OpenAI Responses API with structured JSON output when `VCATION_AI_ENABLED=true` and `OPENAI_API_KEY` is configured on the backend host. Without the key, the deterministic rule-based itinerary preview is used. Keep the key on the server only. Provider usage is billed separately; the AI option is deliberately disabled by default.

Neither AI suggestions nor the current destination cards provide verified live prices, opening hours or availability.

## Deployment boundary

The React frontend and API/database are separate deployments. The source tree and local Docker setup are ready, but a public persistent backend still requires a MySQL service and a Java host to be created in an account controlled by the project owner.

## Brand and media

The approved master Vcation logo has not yet been added; the text wordmark is temporary until the exact approved asset is supplied. Destination photography came from the original starter project and its source/licence information needs verification before commercial/production use.

Do not commit database credentials, token secrets or API keys.
