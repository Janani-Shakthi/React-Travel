# Vcation deployment guide

## Recommended portfolio setup: static public demo

The simplest no-cloud-infrastructure demo is the existing GitHub Pages deployment:

**https://janani-shakthi.github.io/React-Travel/**

The site is a React static build. Visitors choose **Explore with a demo profile** and can try the workspace without creating an account or connecting to a backend.

The public browser demo:
- uses sample trip, itinerary, expense and saved-place data on first run;
- stores changes in the visitor's own browser local storage;
- does not sync data between visitors or devices;
- does not require a cloud VM, managed database, API key or paid add-on.

## Publish updates

The repository includes `.github/workflows/deploy-pages.yml`. On pushes to `main`, GitHub Actions installs dependencies, builds the React app and publishes the `build` directory to the `gh-pages` branch.

Check **GitHub → Actions → Deploy Vcation to GitHub Pages** for the latest run.

The workflow reads the optional repository Actions variable `VCATION_API_BASE_URL`. Leave this variable unset/empty to publish the browser-only demo. Do not set it to a localhost URL for the public build.

## Run the Java + MySQL backend locally

For an interviewer who wants to see the backend code and API behavior, run the full stack locally. No cloud account is needed.

Requirements:
- Docker Desktop with Docker Compose, or JDK 25 + Maven + MySQL 8.4.

### Docker Compose

From the repository root:

1. Copy `.env.example` to `.env`.
2. Replace `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD` and `VCATION_TOKEN_SECRET` with strong local-only values.
3. Keep `VCATION_AI_ENABLED=false` and `VCATION_MAIL_ENABLED=false`.
4. Start the services:

```bash
docker compose up --build
```

5. Verify:

```text
http://localhost:8080/api/v1/health
```

The health response should report `status: ok` and `database: connected`.

To connect the local React frontend to the local API, create a repository-root `.env.local` file:

```env
REACT_APP_API_BASE_URL=http://localhost:8080
```

Then run:

```bash
npm ci
npm start
```

Register a test account and use fictional details only.

### Stop and clean up

Stop containers but preserve the local database:

```bash
docker compose down
```

Stop containers and permanently remove the local database volume:

```bash
docker compose down -v
```

The second command deletes local MySQL demo records. Use it only when you intentionally want a clean reset.

## Connected-account API deployment (optional, not required for this portfolio demo)

The backend supports connected-account mode when a public HTTPS API and persistent database are configured. A hosted backend is not required for the public demo. Do not create a paid cloud VM or enable paid services just to make the portfolio demo work.

If you later choose a free hosting provider, check its current plan limits, sleep behavior, persistence, region availability, account/payment requirements and overage policy before creating resources. A provider's “free” label does not guarantee permanent availability or that every add-on is free.

Configuration:
- Set the frontend build variable `VCATION_API_BASE_URL` to the HTTPS API base URL.
- Set backend `VCATION_ALLOWED_ORIGINS` to the exact deployed frontend origin.
- Configure a strong `VCATION_TOKEN_SECRET`.
- Configure a persistent MySQL database and backups.
- Keep `VCATION_AI_ENABLED=false` unless you deliberately configure a separately billed AI provider.
- Keep SMTP disabled unless email delivery is intentionally configured.

Never expose MySQL port 3306 or the backend's internal port directly to the public internet. Use HTTPS and a reverse proxy/API gateway for a real hosted deployment.

## Technical boundaries

- Spring Boot API endpoints are under `/api/v1`.
- Passwords are BCrypt-hashed; account endpoints issue signed bearer access tokens.
- User-owned trip, itinerary, expense, saved-place and profile operations require authentication.
- The rule-based itinerary preview works without an AI key.
- Password recovery email requires a configured SMTP provider and is disabled by default.
- This is a portfolio demonstration, not a high-availability or production booking system.
