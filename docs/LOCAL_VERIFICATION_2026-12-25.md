# Vcation — Local Full-Stack Verification Record

**Verification date:** 25 December 2026  
**Repository:** https://github.com/Janani-Shakthi/React-Travel  
**Branch:** `main`  
**Application mode:** Local React frontend + local Spring Boot API + local MySQL 8

This record documents the owner's latest manual verification. It is intentionally limited to the workflows actually exercised; it is not a claim that every item in the full test checklist has passed.

## Verified local environment

| Component | Verified configuration / result |
|---|---|
| Operating system | Windows 10, PowerShell |
| Java | Java 25.0.4 |
| Maven | Apache Maven 3.10.3 |
| Database | MySQL Server 8.0.46 |
| Database schema | `vcation` |
| Database application user | `vcation_app` |
| Backend | Spring Boot 4.2, running at `http://localhost:8081` |
| Frontend | React development server at `http://localhost:3000` |
| Health endpoint | `GET http://localhost:8081/api/v1/health` — successful; database reported connected |

Port **8081** is used by the local API because port 8080 was already occupied on this Windows machine by another process. The application supports a configurable `PORT` environment variable; this is a local machine configuration, not a required production port.

## Manual workflows verified

The owner signed in to the locally connected application and performed the following actions:

| ID | Workflow | Result |
|---|---|---|
| LOCAL-01 | Start the Spring Boot backend | **Passed** — application startup completed successfully. |
| LOCAL-02 | Connect Spring Boot to MySQL | **Passed** — Hikari connection pool started and Hibernate initialized against MySQL 8.0.46. |
| LOCAL-03 | Open the database-backed health endpoint | **Passed** — API reported that the database was connected. |
| LOCAL-04 | Start the React frontend | **Passed** — local frontend opened at port 3000. |
| LOCAL-05 | Sign in and sign out | **Passed** — owner completed both flows. |
| LOCAL-06 | Refresh the application after signing in | **Passed** — owner confirmed the application continued to work after refresh. |
| LOCAL-07 | Edit an existing trip budget | **Passed** — updated value remained after refresh. |
| LOCAL-08 | Edit an existing itinerary | **Passed** — updated itinerary remained after refresh. |
| LOCAL-09 | Edit an existing expense | **Passed** — updated expense remained after refresh. |

The owner reported that itinerary and expense edits were also checked after signing out and signing back in. These results support the tested local account workflows and persistence behavior.

## Scope and limitations

- These are owner-run manual checks on one local Windows environment.
- The checks do not replace automated integration tests, security testing, cross-browser testing or a full regression run.
- Create/delete workflows, ownership isolation between multiple users, invalid-input handling, SMTP delivery and live AI-provider calls are not certified by this record.
- The optional live AI and email features remain outside this verification. Keep them disabled for the no-cost demonstration unless deliberately configured.
- The public GitHub Pages demo is a separate browser-only mode unless a public API URL is configured. Do not describe the public demo as using this local MySQL database.

## Local startup notes

The backend was started from the repository's `backend` directory after configuring these environment variables in the same PowerShell session:

- `DB_USERNAME=vcation_app`
- `DB_PASSWORD` entered privately at the prompt (never commit or share it)
- `VCATION_TOKEN_SECRET` generated locally for the development session
- `PORT=8081`

Then:

```powershell
mvn spring-boot:run
```

The React frontend was started from the repository root in a separate PowerShell window:

```powershell
npm start
```

Keep both application terminals open while using the local full-stack application. Stop each process with `Ctrl+C` when finished.

**Credential safety:** Never paste the MySQL password or token secret into GitHub, screenshots, documentation, chat, or source control. This document intentionally records no secret values.
