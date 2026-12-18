# Vcation deployment guide

## Recommended no-monthly-fee portfolio deployment

The current static site remains on GitHub Pages. For the Java API and MySQL, the project includes a Docker Compose stack suitable for an Oracle Cloud Infrastructure Always Free Ampere A1 virtual machine.

OCI's current Always Free documentation lists A1 usage equivalent to 2 OCPUs and 12 GB memory for an Always Free tenancy, plus 200 GB of block volume capacity shared across boot/data volumes. Availability depends on the home region and host capacity; idle Always Free instances may be reclaimed under OCI's published policy. Read the current terms before relying on it for an interview demo:

- https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm

This is self-managed MySQL on a VM, not managed MySQL HeatWave. You are responsible for updating the host, monitoring the database, and creating backups.

## 1. Create the VM

In your Oracle Cloud account:

1. Use your tenancy's home region.
2. Create an Always Free eligible VM.Standard.A1.Flex Ubuntu instance. Keep it within the Always Free limits shown in the console.
3. Add your SSH public key.
4. Assign a public IPv4 address.
5. Configure the subnet security list / network security group:
   - TCP 22: only your own public IP address.
   - TCP 80 and 443: public inbound for HTTP-01 certificate issuance and HTTPS.
   - Do not expose TCP 3306 or 8080 to the public internet.
6. Save the VM public IP.

The OCI console can report out-of-capacity for free shapes in some availability domains; try a different availability domain or later. Do not choose a paid shape by accident.

## 2. Point a hostname at the VM

You need a DNS hostname that resolves to the VM's public IPv4 address. You can use a domain you own or a dynamic DNS hostname. Set that hostname as `API_DOMAIN` in the VM's `.env` file.

Caddy obtains and renews TLS certificates automatically when the hostname resolves to the VM and inbound ports 80/443 are reachable.

## 3. Install Docker

Install Docker Engine and the Docker Compose plugin on the Ubuntu VM using Docker's official instructions:

https://docs.docker.com/engine/install/ubuntu/

Clone this repository, then:

```bash
cp .env.example .env
nano .env
```

Set strong unique values for `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD`, and `VCATION_TOKEN_SECRET`. Set `API_DOMAIN` to the DNS hostname. Keep `VCATION_AI_ENABLED=false` unless you have deliberately configured an OpenAI API key and billing.

Start the API, database and HTTPS proxy:

```bash
docker compose --profile production up -d --build
```

Check the containers:

```bash
docker compose ps
docker compose logs -f api
```

Verify:

```bash
curl https://YOUR_API_DOMAIN/api/v1/health
```

Expected response includes `status: ok` and `database: connected`.

## 4. Connect GitHub Pages to the API

In the GitHub repository:

1. Open **Settings → Secrets and variables → Actions → Variables**.
2. Add a repository variable named `VCATION_API_BASE_URL`.
3. Set its value to `https://YOUR_API_DOMAIN` (no trailing slash).
4. Re-run the **Deploy Vcation to GitHub Pages** workflow, or push a new commit to `main`.

The frontend will then compile in connected-account mode. If the variable is empty, the site remains in browser-demo mode.

The backend `VCATION_ALLOWED_ORIGINS` value must include exactly `https://janani-shakthi.github.io`. Add other trusted origins only when you need them.

## 5. Optional password recovery email

Password-reset links use SMTP and are disabled by default. To enable them on the backend, configure:

- `VCATION_MAIL_ENABLED=true`
- `VCATION_MAIL_FROM` — a sender address approved by your mail provider
- `VCATION_PUBLIC_URL=https://janani-shakthi.github.io/React-Travel`
- `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`
- `MAIL_SMTP_AUTH=true`, `MAIL_SMTP_STARTTLS=true`

The API stores only a SHA-256 hash of the reset token. Each link can be used once and expires after 30 minutes. Forgot-password requests return a generic response to avoid revealing whether an email is registered. Test mail delivery before enabling this feature for accounts.

## 6. Check the connected flow

- Register a new account.
- Sign out and sign back in using the same credentials.
- Create a trip and refresh the browser; the trip should still exist.
- Generate an itinerary preview; it should not save until you click Save.
- Edit the itinerary and save a new version.
- Add and remove an expense; totals should remain after refresh.
- Save a place and update profile preferences.
- Change your password and sign in using the new password.
- Mark a trip complete and check Travel Wrapped.
- Delete a test account only after verifying that the data is test data.

## 7. Backups and operations

The MySQL data directory is held in the Docker named volume `vcation_mysql_data`. A volume is persistent across container rebuilds, but it is not a backup. Schedule encrypted database dumps to storage outside this VM and test restoring one before using real personal data.

Keep the VM patched. Keep only ports 22, 80 and 443 reachable externally. Never expose MySQL. Do not commit `.env`, database passwords, token secrets or API keys.

## Boundaries

- The API uses BCrypt password hashing and signed bearer access tokens. Tokens expire after 24 hours.
- Email verification and password reset email delivery are not implemented yet.
- Optional AI itinerary generation requires a separately billed API key; the rule-based fallback works without it.
- AI-generated activity suggestions are not live price, opening-hours, safety or availability checks.
- The current destination photographs still need original source/licence verification, and the approved Vcation logo asset still needs to be supplied.
- This is a portfolio/demo deployment guide, not a high-availability production design.
