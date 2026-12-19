# Vcation — Manual Test Checklist

Use this checklist on the laptop before presenting the project. Record the date, browser, local environment and result for each test. Do not use real personal information or real passwords.

## A. Public browser demo

Open https://janani-shakthi.github.io/React-Travel/

| ID | Test | Expected result | Result |
|---|---|---|---|
| WEB-01 | Landing page opens | Hero, navigation and sections render without broken assets. | ☐ |
| WEB-02 | Navigate to Explore | Explore screen loads. | ☐ |
| WEB-03 | Search destinations | Results filter by destination/country text. | ☐ |
| WEB-04 | Select category filters | Results update; clear filters restores all places. | ☐ |
| WEB-05 | Open demo profile | Workspace opens without a real account. | ☐ |
| WEB-06 | First-run sample workspace | Kyoto and Pondicherry sample trips, saved places and expenses appear. | ☐ |
| WEB-07 | Refresh browser | Demo records remain in that browser. | ☐ |
| WEB-08 | Create trip | New trip appears in My Trips and dashboard. | ☐ |
| WEB-09 | Edit and duplicate trip | Changes persist; duplicate has a separate record. | ☐ |
| WEB-10 | Complete a trip | Status changes and Travel Wrapped includes it for the year. | ☐ |
| WEB-11 | Delete trip | Trip and related demo expenses/itinerary disappear. | ☐ |
| WEB-12 | Generate itinerary preview | A rule-based itinerary appears without external API access. | ☐ |
| WEB-13 | Edit and save itinerary version | New version is saved and visible in version list. | ☐ |
| WEB-14 | Add/edit/delete expense | Expense list and category totals update correctly. | ☐ |
| WEB-15 | Add/delete saved place | Saved Places list updates. | ☐ |
| WEB-16 | Save profile preferences | Selected style, pace and interests remain after refresh. | ☐ |
| WEB-17 | Travel Wrapped | Recap reflects completed sample trips; print action opens print dialog. | ☐ |
| WEB-18 | Sign out and back in | Demo session behavior is clear; local records remain. | ☐ |
| WEB-19 | Responsive layout | Navigation and cards remain usable at mobile/tablet widths. | ☐ |

Note: public demo data is local to the browser and is not shared across devices or visitors.

## B. Local API + MySQL

Requirements: Docker Desktop / Compose, or Java 25 + Maven + MySQL 8.4.

1. Copy root `.env.example` to `.env`.
2. Replace all placeholder database passwords and token secret.
3. Keep `VCATION_AI_ENABLED=false` and `VCATION_MAIL_ENABLED=false`.
4. Set `VCATION_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001,https://janani-shakthi.github.io`.
5. Start: `docker compose up --build`.

| ID | Test | Expected result | Result |
|---|---|---|---|
| API-01 | MySQL container starts | MySQL health check becomes healthy. | ☐ |
| API-02 | GET `/api/v1/health` | HTTP 200 with database connected. | ☐ |
| API-03 | Stop MySQL and call health | Service-unavailable response; no false healthy status. | ☐ |
| API-04 | Register fictional user | HTTP success, user profile and bearer token returned. | ☐ |
| API-05 | Register same email again | Conflict response; no duplicate user. | ☐ |
| API-06 | Login correct password | Token returned. | ☐ |
| API-07 | Login wrong password | Unauthorized response. | ☐ |
| API-08 | Call protected endpoint without token | Request is rejected. | ☐ |
| API-09 | Call protected endpoint with valid token | Request succeeds for signed-in user. | ☐ |
| API-10 | Create trip | Trip is persisted in MySQL and returned. | ☐ |
| API-11 | List trips after API restart | Previously created trip remains. | ☐ |
| API-12 | Create/update/delete expense | CRUD works and summary totals recalculate. | ☐ |
| API-13 | Create itinerary preview | Rule-based preview works with AI disabled. | ☐ |
| API-14 | Save and activate itinerary version | Version persists and active flag updates. | ☐ |
| API-15 | Save/delete place | Record persists and is removed correctly. | ☐ |
| API-16 | Update profile/preferences | Updated values survive re-login. | ☐ |
| API-17 | Delete account | Owned records and account are removed. | ☐ |
| API-18 | Verify ownership | One test user cannot read/update another user's records. | ☐ |
| API-19 | Stop stack and restart | MySQL named volume preserves records. | ☐ |

To stop: `docker compose down`.  
To intentionally delete local test database data: `docker compose down -v` (destructive).

## C. AI itinerary feature — no-cost-safe path

| ID | Test | Expected result | Result |
|---|---|---|---|
| AI-01 | Keep `VCATION_AI_ENABLED=false`, no API key | Itinerary preview uses rule-based fallback. | ☐ |
| AI-02 | Inspect fallback content | Valid day/activity JSON; suggestions are labelled for local verification. | ☐ |
| AI-03 | Optional live AI request | Only run if the project owner intentionally enables a separately billed API key and accepts usage charges. Otherwise mark Not tested. | ☐ |

Do not place `OPENAI_API_KEY` in React environment variables, frontend source, GitHub Pages variables or the public repository.

## D. Password-reset email

Password reset email is disabled unless SMTP is configured. Do not claim end-to-end email recovery was tested unless a test SMTP account is intentionally configured and a real test email is received. No mail credentials should be committed.

## E. Final result

| Area | Sign-off |
|---|---|
| Public browser demo | ☐ Pass ☐ Needs fixes |
| Responsive frontend | ☐ Pass ☐ Needs fixes |
| MySQL connectivity | ☐ Pass ☐ Needs fixes |
| Auth and ownership | ☐ Pass ☐ Needs fixes |
| API CRUD/persistence | ☐ Pass ☐ Needs fixes |
| Rule-based itinerary | ☐ Pass ☐ Needs fixes |
| Live AI API | ☐ Not tested ☐ Pass ☐ Needs fixes |
| Documentation and interview explanation | ☐ Pass ☐ Needs fixes |

Bugs found / notes:

- 
- 
- 
