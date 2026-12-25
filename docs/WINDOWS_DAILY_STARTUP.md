# Vcation — Windows daily startup guide

This guide is for the existing local Windows setup that was manually verified on 25 December 2026. It does not change application code or database contents.

## Verified local setup

- Windows PowerShell
- MySQL Server 8.0.46, Windows service `MySQL80`
- Java 25.0.4
- Apache Maven 3.10.3
- MySQL schema: `vcation`
- Application database user: `vcation_app`
- Spring Boot API: `http://localhost:8081`
- React frontend: `http://localhost:3000`

Port 8081 is used on this machine because another process occupies port 8080. This is a local configuration, not a universal project requirement.

## Start the backend

1. Make sure the MySQL80 Windows service is running. If it is stopped, open PowerShell and run:

```powershell
Start-Service MySQL80
```

2. Open a PowerShell window in the backend directory:

```powershell
cd "C:\Users\janan\OneDrive\Desktop\PROJECTS\React-Travel\backend"
```

3. Configure the database credentials and a fresh development token secret in that same PowerShell window. The database password is entered at a hidden prompt and is not saved in the repository:

```powershell
$env:DB_USERNAME = "vcation_app"
$env:PORT = "8081"

$securePassword = Read-Host "Enter MySQL vcation_app password" -AsSecureString
$env:DB_PASSWORD = [System.Net.NetworkCredential]::new("", $securePassword).Password
Remove-Variable securePassword

$bytes = New-Object byte[] 48
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
try {
  $rng.GetBytes($bytes)
  $env:VCATION_TOKEN_SECRET = [Convert]::ToBase64String($bytes)
} finally {
  $rng.Dispose()
}

mvn spring-boot:run
```

Keep this terminal open while using Vcation. The password and token secret are environment variables for this PowerShell session only. A newly generated token secret means users may need to sign in again after a backend restart; it does not delete database records.

Expected startup messages include a successful Hikari connection pool, Tomcat started on port 8081, and the Spring Boot application started.

## Start the frontend

Open a second PowerShell window. Leave the backend window running.

```powershell
cd "C:\Users\janan\OneDrive\Desktop\PROJECTS\React-Travel"
npm start
```

Open the local URL printed by React, normally `http://localhost:3000`.

## Confirm the API is healthy

Open this URL in a browser:

```text
http://localhost:8081/api/v1/health
```

A successful response reports that the Vcation API is healthy and the database is connected.

## Stop the applications

- In the React terminal, press `Ctrl+C`.
- In the Spring Boot terminal, press `Ctrl+C`.
- MySQL is a Windows service and can remain running; stop it separately only if you want to.

## Troubleshooting notes

- **Access denied for `vcation_app`:** confirm the password entered is the password for the MySQL application user `vcation_app`, not necessarily the MySQL `root` password.
- **Access denied using password: NO:** `DB_PASSWORD` was not set in the same PowerShell session that started Maven. Re-enter it using the secure prompt above.
- **Missing token-secret error:** set `VCATION_TOKEN_SECRET` in the same PowerShell session before starting Maven.
- **Port 8080 already in use:** this machine uses `PORT=8081`; do not terminate unrelated services just to reclaim 8080.
- **Database connection refused:** make sure the MySQL Windows service is running and listening on port 3306.

Never commit or share the MySQL password, token secret, or any other credentials. Do not put them in screenshots, README files, or chat messages.

## Verified workflow record

The owner manually confirmed local login/logout, page refresh, existing budget editing, itinerary editing and expense editing. The edits remained after refresh; itinerary and expense edits were also checked after signing out and signing back in. See [LOCAL_VERIFICATION_2026-12-25.md](./LOCAL_VERIFICATION_2026-12-25.md) for the scope and limitations of that verification.
