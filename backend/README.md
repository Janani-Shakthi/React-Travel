# Vcation API

Java 25 / Spring Boot 4.2 / MySQL 8 API for the Vcation travel planner.

## Local development with Docker (recommended)

From the repository root:

1. Copy `.env.example` to `.env`.
2. Change the local MySQL passwords and generate a long `VCATION_TOKEN_SECRET`.
3. Run `docker compose up --build`.
4. Check `http://localhost:8080/api/v1/health`.

The Docker Compose setup starts MySQL 8.4 and the Spring Boot API. MySQL data is kept in the named `vcation_mysql_data` volume.

Do not reuse the example passwords or token secret in a hosted service.

## Run without Docker

Requirements: JDK 25, Maven 3.6.3+, and MySQL 8+.

Create a database called `vcation`, set the variables below, then from `backend/` run:

```bash
mvn spring-boot:run
```

Environment variables:

- `DB_URL` — e.g. `jdbc:mysql://localhost:3306/vcation?useSSL=false&serverTimezone=UTC`
- `DB_USERNAME`
- `DB_PASSWORD`
- `VCATION_TOKEN_SECRET` — a long randomly generated secret
- `VCATION_ALLOWED_ORIGINS` — comma-separated exact allowed origins
- `VCATION_AI_ENABLED` — `false` by default
- `OPENAI_API_KEY` — optional; keep it only in backend hosting secrets
- `OPENAI_MODEL` — defaults to `gpt-6-luna`

## API overview

- Health: `GET /api/v1/health`
- Auth: `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `GET /api/v1/auth/me`
- Trips: `GET/POST /api/v1/trips`, `GET/PUT/DELETE /api/v1/trips/{id}`, `POST /{id}/complete`, `PUT /{id}/budget`
- Itineraries: `GET /api/v1/trips/{id}/itineraries`, `POST /generate-preview`, `POST /generate`, `POST /{versionId}/activate`, `DELETE /{versionId}`
- Expenses: `GET/POST /api/v1/trips/{id}/expenses`, `GET /expenses/summary`, `PUT/DELETE /expenses/{expenseId}`
- Saved places: `GET/POST /api/v1/saved-places`, `DELETE /api/v1/saved-places/{id}`
- Profile: `GET/PUT/DELETE /api/v1/profile`
- Dashboard: `GET /api/v1/dashboard`
- Wrapped: `GET /api/v1/wrapped/{year}`

All user data endpoints require `Authorization: Bearer <token>`. Passwords are BCrypt-hashed; access tokens are HMAC-SHA256 signed and expire after 24 hours. Ownership is checked on user-specific reads and writes.

## AI itinerary generation

The backend supports an optional OpenAI Responses API integration using structured JSON output. It is disabled by default. When disabled, or if the provider is temporarily unavailable, Vcation returns a rule-based itinerary preview. The API key never belongs in React, GitHub Pages, or source control.

AI suggestions are not live travel research. They do not verify opening hours, prices, safety, reservations or availability. Users must verify details independently.

## Static frontend connection

The GitHub Pages build reads the repository Actions variable `VCATION_API_BASE_URL` as `REACT_APP_API_BASE_URL`. Leave it empty to retain the browser demo. Set it to the HTTPS base URL of the deployed API to enable server-backed registration, login and workspace data.

The API's CORS allowlist must include exactly `https://janani-shakthi.github.io`.

## Still required before production use

- Deploy the API and configure a persistent MySQL instance.
- Configure a strong token secret and exact CORS origins in the backend host.
- Configure backups, monitoring, rate limiting, HTTPS and security review.
- Add email verification, password reset email delivery and session revocation.
- Verify original photo licences and add the approved Vcation master logo.

Never commit database credentials, token secrets or API keys.
