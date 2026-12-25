# Vcation — Project Handover

Last reviewed: 25 December 2026  
Repository: https://github.com/Janani-Shakthi/React-Travel  
Live browser demo: https://janani-shakthi.github.io/React-Travel/

## 1. Project scope

Vcation is a travel-planning portfolio application. The intended interview scope is a compact, explainable full-stack project rather than a production travel-booking platform.

The repository contains:
- A React 18 single-page application for destination discovery and the travel workspace.
- A Java 25 / Spring Boot 4.2 REST API.
- A MySQL 8.4 database accessed through Spring Data JPA / Hibernate.
- A browser-only demo mode with sample data for the public static deployment.
- A local Docker Compose stack for demonstrating the API and persistent database together.

### Deployment modes

**Public portfolio demo:** GitHub Pages serves the React application. When no `REACT_APP_API_BASE_URL` is set, authentication is a demo-profile entry and workspace records are kept in the visitor's own browser local storage. This is not a shared account/database and changes do not sync between visitors or devices.

**Local full-stack demonstration:** Run the Spring Boot API and MySQL through Docker Compose, then run React locally with `REACT_APP_API_BASE_URL=http://localhost:8080`. This is the mode to use when demonstrating real registration, authentication, SQL persistence and API behavior.

The Java backend is implemented in the repository and its CI tests pass. It is not currently deployed as a public API with a hosted database.

## 2. Architecture

```text
                   PUBLIC PORTFOLIO DEMO
Browser
  |
  v
React 18 + React Router
  |
  +-- Explore pages
  +-- Workspace pages
  +-- Browser demo storage (localStorage)
  |
  v
GitHub Pages static hosting


                   LOCAL FULL-STACK DEMO
Browser
  |
  v
React 18 (localhost:3000)
  |
  | HTTPS/HTTP REST + Bearer token
  v
Spring Boot 4.2 / Java 25 (localhost:8080)
  |
  +-- Controllers (/api/v1)
  +-- Services (business logic)
  +-- Spring Security + token filter
  +-- Spring Data JPA repositories
  |
  v
MySQL 8.4 (localhost:3306)
```

### Main code locations

| Area | Location |
|---|---|
| React app entry and routing | `src/App.js` |
| Landing page | `src/pages/Home.js` |
| Destination discovery | `src/pages/Explore.js` |
| Main travel workspace | `src/pages/Workspace.js` |
| Browser API client | `src/services/api.js` |
| First-run demo seed | `src/services/demoData.js` |
| API application entry | `backend/src/main/java/com/vcation/api/VcationApiApplication.java` |
| API controllers | `backend/src/main/java/com/vcation/api/controller/` |
| Business services | `backend/src/main/java/com/vcation/api/service/` |
| JPA entities | `backend/src/main/java/com/vcation/api/entity/` |
| JPA repositories | `backend/src/main/java/com/vcation/api/repository/` |
| Security | `backend/src/main/java/com/vcation/api/security/` and `config/SecurityConfig.java` |
| Runtime configuration | `backend/src/main/resources/application.yml` |
| Local stack | `docker-compose.yml` and `backend/Dockerfile` |

## 3. Database schema

Hibernate maps the following six entity classes to MySQL tables. The application currently uses `spring.jpa.hibernate.ddl-auto=update`; Hibernate updates the schema at application startup. There are no versioned Flyway/Liquibase migrations in this repository, so treat the schema below as the logical model reflected by the current JPA entities.

### Entity relationship overview

```text
users
  | 1
  |------< trips
  |          | 1
  |          |------< expenses
  |          |
  |          |------< itinerary_versions
  |
  |------< saved_places
  |
  |------< password_reset_tokens
```

### Tables and important columns

| Table | Important columns | Relationship / constraints |
|---|---|---|
| `users` | `id UUID PK`, `display_name VARCHAR(120)`, `email VARCHAR(190)`, `password_hash VARCHAR(100)`, `avatar_url VARCHAR(500)`, `travel_preferences LONGTEXT`, `created_at` | Email has a unique constraint. |
| `trips` | `id UUID PK`, `user_id UUID FK`, `name VARCHAR(120)`, `destination VARCHAR(120)`, `start_date`, `end_date`, `travellers INT`, `trip_type VARCHAR(50)`, `starting_location VARCHAR(120)`, `interests_json LONGTEXT`, `budget_amount DECIMAL(14,2)`, `currency VARCHAR(3)`, `status VARCHAR(20)`, `created_at` | Many trips belong to one user. |
| `expenses` | `id UUID PK`, `trip_id UUID FK`, `category VARCHAR(60)`, `description VARCHAR(180)`, `amount DECIMAL(14,2)`, `currency VARCHAR(3)`, `expense_date` | Many expenses belong to one trip. |
| `itinerary_versions` | `id UUID PK`, `trip_id UUID FK`, `version_number INT`, `title VARCHAR(140)`, `content LONGTEXT`, `active BOOLEAN`, `created_at` | Many saved versions belong to one trip; content is JSON text. |
| `saved_places` | `id UUID PK`, `user_id UUID FK`, `name VARCHAR(140)`, `country VARCHAR(120)`, `category VARCHAR(40)`, `note VARCHAR(500)`, `image_url VARCHAR(600)`, `created_at` | Many saved places belong to one user. |
| `password_reset_tokens` | `id UUID PK`, `user_id UUID FK`, `token_hash CHAR(64)`, `expires_at`, `used_at`, `created_at` | Token hash is unique; expiry has an index. |

Notes:
- UUIDs are used for primary identifiers.
- Passwords are stored as BCrypt hashes, not plaintext.
- Password reset tokens are stored as SHA-256 hashes and expire after 30 minutes.
- Trip interests, user preferences and itinerary content are stored as JSON text in LONGTEXT columns.
- Application delete operations manually remove dependent expenses and itinerary versions before deleting a trip/account.

## 4. REST API reference

Base URL for local work: `http://localhost:8080`  
All user-specific endpoints require `Authorization: Bearer <token>`, except registration, login, password-recovery endpoints and the health endpoint.

### Health

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/v1/health` | Public | Confirms API is running and checks that a database connection is available. |

The health endpoint intentionally returns service-unavailable when it cannot acquire a valid database connection.

### Authentication

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Create account and return access token/profile. |
| POST | `/api/v1/auth/login` | Public | Verify credentials and return access token/profile. |
| GET | `/api/v1/auth/me` | Bearer token | Return the signed-in user. |
| POST | `/api/v1/auth/forgot-password` | Public | Request a reset email; generic response avoids account enumeration. |
| POST | `/api/v1/auth/reset-password` | Public | Set a new password using a valid reset token. |

### Dashboard and trips

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/v1/dashboard` | Bearer token | Dashboard counts and upcoming trip summary. |
| GET | `/api/v1/trips` | Bearer token | List the current user's trips. |
| POST | `/api/v1/trips` | Bearer token | Create a trip. |
| GET | `/api/v1/trips/{tripId}` | Bearer token | Read one owned trip. |
| PUT | `/api/v1/trips/{tripId}` | Bearer token | Update trip details. |
| POST | `/api/v1/trips/{tripId}/complete` | Bearer token | Mark a trip completed. |
| PUT | `/api/v1/trips/{tripId}/budget` | Bearer token | Change trip budget/currency. |
| DELETE | `/api/v1/trips/{tripId}` | Bearer token | Delete a trip and its dependent itinerary/expense records. |

### Itineraries

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/v1/trips/{tripId}/itineraries` | Bearer token | List itinerary versions for an owned trip. |
| POST | `/api/v1/trips/{tripId}/itineraries/generate-preview` | Bearer token | Generate a non-persisted preview. |
| POST | `/api/v1/trips/{tripId}/itineraries/generate` | Bearer token | Generate and save a new version. |
| POST | `/api/v1/trips/{tripId}/itineraries` | Bearer token | Save edited itinerary content as a new version. |
| GET | `/api/v1/trips/{tripId}/itineraries/{versionId}` | Bearer token | Read one version. |
| POST | `/api/v1/trips/{tripId}/itineraries/{versionId}/activate` | Bearer token | Make a saved version active. |
| DELETE | `/api/v1/trips/{tripId}/itineraries/{versionId}` | Bearer token | Delete a non-active version. |

### Expenses and saved places

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/v1/trips/{tripId}/expenses` | Bearer token | List expenses for a trip. |
| GET | `/api/v1/trips/{tripId}/expenses/summary` | Bearer token | Total spent, category totals and remaining budget. |
| POST | `/api/v1/trips/{tripId}/expenses` | Bearer token | Add an expense. |
| PUT | `/api/v1/trips/{tripId}/expenses/{expenseId}` | Bearer token | Edit an expense. |
| DELETE | `/api/v1/trips/{tripId}/expenses/{expenseId}` | Bearer token | Delete an expense. |
| GET | `/api/v1/saved-places` | Bearer token | List saved places. |
| POST | `/api/v1/saved-places` | Bearer token | Save a place. |
| DELETE | `/api/v1/saved-places/{id}` | Bearer token | Remove a saved place. |

### Profile and Travel Wrapped

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/v1/profile` | Bearer token | Read profile/preferences. |
| PUT | `/api/v1/profile` | Bearer token | Update profile/preferences. |
| POST | `/api/v1/profile/password` | Bearer token | Change password after checking current password. |
| DELETE | `/api/v1/profile` | Bearer token | Delete account and associated records. |
| GET | `/api/v1/wrapped/{year}` | Bearer token | Return completed-trip recap for a year. |

## 5. Authentication and security behavior

- Spring Security is stateless; the frontend sends a bearer token for protected API requests.
- Password hashes use BCrypt.
- Access tokens are signed with HMAC-SHA256 and are configured to expire after 24 hours. Startup rejects a missing/short signing secret (minimum 32 characters) and a token lifetime shorter than one hour.
- The authentication filter validates token signature/expiry before setting the current user.
- Service queries and controllers scope records to the authenticated user.
- CORS is configured through `VCATION_ALLOWED_ORIGINS`.
- Password reset requests return a generic response. If SMTP is configured, a random token is generated, only its SHA-256 hash is stored, and the email link expires after 30 minutes.
- Password reset email is disabled by default.

**Portfolio security limitations to explain honestly:** this is not production-hardened identity infrastructure. The current signed token implementation does not expose a refresh-token or server-side revocation flow. Changing a password does not itself invalidate previously issued tokens. Before any real public multi-user deployment, use a well-reviewed token/session lifecycle, stronger deployment-secret management, rate limiting, audit logging and a security review.

## 6. Itinerary generation and AI behavior

The itinerary service has two paths:

1. **Rule-based fallback:** available without an external key; it creates a flexible daily plan and marks suggestions for local verification.
2. **AI-assisted path:** when `VCATION_AI_ENABLED=true` and `OPENAI_API_KEY` is configured on the backend, `OpenAiItineraryGenerator` calls the OpenAI Responses API with a JSON Schema response format. The API key is read only on the server; it must never be placed in React environment variables or committed to Git.

Default configuration:
- `VCATION_AI_ENABLED=false`
- `OPENAI_API_KEY=`
- `OPENAI_MODEL=gpt-6-luna`

The live AI request has **not** been executed as part of the current automated checks. Do not enable it just to make the demo work: API usage can incur a separate charge. For a zero-cost interview demonstration, use the rule-based itinerary generation and describe the optional AI integration as implemented but not live-key-tested.

AI itinerary suggestions are not live travel research and do not verify prices, opening hours, safety, reservations or availability.

## 7. Local setup

### Requirements

Preferred: Docker Desktop with Docker Compose. The Compose file starts MySQL 8.4 and the Java API.

Alternative manual setup: Java 25, Maven 3.6.3+, and MySQL 8.4.

### Start MySQL + API with Docker Compose

From the repository root:

1. Copy `.env.example` to `.env`.
2. Replace the placeholder values for `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD` and `VCATION_TOKEN_SECRET`. Use distinct, strong local-only values.
3. For a local React client, set:

```env
VCATION_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001,https://janani-shakthi.github.io
VCATION_AI_ENABLED=false
VCATION_MAIL_ENABLED=false
REACT_APP_API_BASE_URL=
```

4. Start the local services:

```bash
docker compose up --build
```

5. Verify the database-backed health endpoint:

```text
http://localhost:8080/api/v1/health
```

Expected successful response includes `status: ok`, `service: vcation-api`, and `database: connected`.

6. In a second terminal, create `.env.local` in the repository root:

```env
REACT_APP_API_BASE_URL=http://localhost:8080
```

7. Start React:

```bash
npm ci
npm start
```

Open `http://localhost:3000/React-Travel` (the React Router basename is based on the CRA public URL). Register a fictional test account and test the connected-account flow.

Stop services:

```bash
docker compose down
```

To delete the local database volume and all locally stored Vcation test data:

```bash
docker compose down -v
```

The second command is destructive. Use it only when you want to reset the local database.

### No Docker available

Install/use MySQL 8.4 and Java 25 locally, create a database named `vcation`, configure `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` and `VCATION_TOKEN_SECRET`, then from `backend/` run:

```bash
mvn spring-boot:run
```

In another terminal, set `REACT_APP_API_BASE_URL=http://localhost:8080` in the React root `.env.local` and run `npm start`.

## 8. Environment variables

| Variable | Purpose | Default / note |
|---|---|---|
| `PORT` | API listen port | `8080` |
| `DB_URL` | JDBC connection URL | Local MySQL URL in application.yml; Compose overrides to the `mysql` service |
| `DB_USERNAME` / `DB_PASSWORD` | Database credentials | Root config uses placeholders; Compose uses `vcation_app` |
| `VCATION_TOKEN_SECRET` | HMAC token signing secret | Set a unique, long secret; never use the repository example in a public deployment |
| `VCATION_ALLOWED_ORIGINS` | CORS allowlist | Comma-separated exact origins |
| `VCATION_AI_ENABLED` | Enable external AI call | `false` |
| `OPENAI_API_KEY` | AI provider secret | Empty by default; backend only |
| `OPENAI_MODEL` | AI model identifier | `gpt-6-luna` |
| `VCATION_MAIL_ENABLED` | Enable password-reset email | `false` |
| `VCATION_MAIL_FROM`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD` | SMTP delivery | Not required for demo |
| `REACT_APP_API_BASE_URL` | React API base URL | Empty means browser-only demo |
| `VCATION_PUBLIC_URL` | Password-reset link base | GitHub Pages URL by default |

Never commit `.env`, API keys, passwords, SSH private keys or production secrets.

## 9. Current verification status

Latest local manual verification: 25 December 2026. See [docs/LOCAL_VERIFICATION_2026-12-25.md](./LOCAL_VERIFICATION_2026-12-25.md) for the environment, exact scope and limitations.

| Check | Current result | What it proves |
|---|---|---|
| React production build | Passed | The owner previously ran `npm run build`; Create React App reported successful compilation. |
| Spring Boot local startup | Passed | The API started successfully on the owner's Windows machine using port 8081. |
| MySQL connectivity | Passed | Hikari connected to MySQL 8.0.46 and the health endpoint reported the database connected. |
| React local startup | Passed | The frontend opened at `http://localhost:3000`. |
| Login and logout | Manually passed | The owner completed both flows in connected local mode. |
| Refresh and persisted budget edit | Manually passed | An edited existing budget remained after refresh. |
| Itinerary edit and persistence | Manually passed | An edited existing itinerary remained after refresh; the owner also checked after signing out and back in. |
| Expense edit and persistence | Manually passed | An edited existing expense remained after refresh; the owner also checked after signing out and back in. |
| Maven automated tests | CI status previously passed | Existing backend unit tests passed in GitHub Actions; this is distinct from the manual checks above. |
| Live OpenAI request | Not tested | AI requires an API key and may incur usage charges; keep disabled for no-cost demo. |
| SMTP password reset | Not live-tested | Requires configured SMTP service; disabled by default. |
| Full regression/security/cross-browser suite | Not completed | Do not claim every feature or production security scenario has been verified. |

The local verification is limited to the workflows listed above on one Windows machine. It does not certify create/delete workflows, multi-user ownership isolation, invalid-input handling, SMTP delivery, live AI-provider calls or production readiness.

## 10. Recommended manual sign-off

Use `docs/TEST_CHECKLIST.md` as the manual test record. The minimum interview-ready sign-off is:
- public demo navigation and core workspace actions work;
- local health endpoint reports database connected;
- registration/login and bearer-protected endpoints work;
- trip, itinerary, expense and saved-place records persist after API restart;
- the rule-based itinerary path works without any AI key;
- browser demo/local full-stack boundaries are explained accurately.

## 11. Interview explanation

A truthful project summary:

> Vcation is a travel-planning application with a React frontend and a Java Spring Boot REST API. I implemented account registration and login, trip and itinerary management, budget and expense tracking, saved places and a yearly travel recap. The backend uses Spring Security, BCrypt password hashing, Spring Data JPA and MySQL. The public portfolio link is a browser-based demo, and I can also run the API and database locally to demonstrate persistent full-stack behavior. Itinerary generation includes a rule-based fallback and an optional server-side AI integration.

Do not describe the current GitHub Pages demo as a publicly hosted Spring Boot/MySQL system; the backend is currently demonstrated locally.
