# Vcation API

Java 25, Spring Boot 4.2 and MySQL backend for Vcation.

## Requirements

- JDK 25 (Spring Boot 4.2 supports Java 17–27)
- Maven 3.6.3+ (or use the Maven wrapper)
- MySQL 8+

## Configure

Create a MySQL database named `vcation`, then set environment variables:

- `DB_URL` — e.g. `jdbc:mysql://localhost:3306/vcation?useSSL=false&serverTimezone=UTC`
- `DB_USERNAME`
- `DB_PASSWORD`
- `VCATION_TOKEN_SECRET` — use a long random secret in any shared deployment
- `VCATION_ALLOWED_ORIGINS` — comma-separated exact origins

The local defaults target `localhost:3306` and user `root`; provide your local MySQL password via `DB_PASSWORD`.

## Run

From the `backend` directory:

```bash
mvn spring-boot:run
```

API health: `GET http://localhost:8080/api/v1/health`.

## Endpoints

| Area | Endpoints |
|---|---|
| Auth | `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `GET /api/v1/auth/me` |
| Trips | `GET/POST /api/v1/trips`, `GET/PUT/DELETE /api/v1/trips/{id}`, `POST /{id}/complete`, `PUT /{id}/budget` |
| Itineraries | `GET/POST /api/v1/trips/{id}/itineraries`, `POST /generate`, `POST /{versionId}/activate`, `DELETE /{versionId}` |
| Expenses | `GET/POST /api/v1/trips/{id}/expenses`, `GET /expenses/summary`, `PUT/DELETE /expenses/{expenseId}` |
| Saved places | `GET/POST /api/v1/saved-places`, `DELETE /api/v1/saved-places/{id}` |
| Profile | `GET/PUT/DELETE /api/v1/profile` |
| Dashboard | `GET /api/v1/dashboard` |
| Travel Wrapped | `GET /api/v1/wrapped/{year}` |

All user-owned endpoints require `Authorization: Bearer <token>`. Registration and login return a signed 24-hour access token. Passwords are BCrypt-hashed. Trip and expense ownership is checked on reads and mutations.

## Important scope notes

- The first itinerary generator is rule-based, not an external AI integration. It creates a modifiable starter plan and explicitly tells users to verify current opening times, prices and availability.
- Password reset and email verification are not wired to an email provider.
- Image upload/object storage, Google OAuth, receipt upload, live travel feeds, and AI-provider integration are not enabled.
- The current GitHub Pages frontend is a browser-only demo. The API is not deployed or connected to the static site until a hosted Java service and MySQL database are configured.

## Production hardening

Before real public accounts: HTTPS, long generated secret, exact CORS allowlist, rate limiting, email verification and recovery, backups, tested account deletion, upload validation, monitoring and dependency/security review. Do not commit credentials.
