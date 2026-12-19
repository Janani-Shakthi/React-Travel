# Vcation — Windows local MySQL + Spring Boot setup

This guide runs the actual Java API and MySQL database directly on Windows. Docker Desktop is not required. The public GitHub Pages demo remains browser-only; use this local setup to demonstrate the connected full-stack application.

## 1. Check what is already installed

Open **PowerShell** (not the MySQL Workbench query editor) and run:

```powershell
java -version
mvn -version
mysql --version
Get-Service | Where-Object { $_.Name -match 'mysql' -or $_.DisplayName -match 'mysql' } | Format-Table Status, Name, DisplayName -AutoSize
Test-NetConnection 127.0.0.1 -Port 3306
```

Expected:
- Java: JDK 25.
- Maven: 3.6.3 or newer (Maven 3.10.x is fine).
- MySQL Server: a Windows service such as `MySQL80` or `MySQL84`, normally running.
- TCP port 3306: `TcpTestSucceeded : True`.

**Workbench is not the MySQL Server.** Workbench is the graphical client. It can connect to a local or remote Server, but it does not itself run the database engine. If the `mysql` command is missing, the server service check and Workbench connection can still help determine whether Server is installed.

## 2. If MySQL Server is not installed

Install **MySQL Community Server 8.4 LTS** using the official Windows MSI installer and run MySQL Configurator when prompted:

- Official Windows installation guide: https://dev.mysql.com/doc/refman/8.4/en/windows-installation.html
- Official downloads: https://dev.mysql.com/downloads/mysql/

Choose a local development server configuration, keep TCP port `3306`, configure a strong root password, and configure MySQL as a Windows service. Do not enable remote network access for this local test. Start the service after configuration.

MySQL 8.4 on Windows requires the Microsoft Visual C++ 2019 Redistributable; check the official installation page if the installer reports that prerequisite.

## 3. Start or verify the MySQL Windows service

Use the service name shown by `Get-Service`. Example only:

```powershell
Get-Service MySQL80
Start-Service MySQL80
Get-Service MySQL80
Test-NetConnection 127.0.0.1 -Port 3306
```

If your service is named `MySQL84`, use that exact name instead. If it is already running, do not start another MySQL server.

## 4. Create the Vcation database and a dedicated local app user

Open MySQL Workbench and connect to your local MySQL Server as an administrative user (usually `root`). Open a SQL tab and run the following statements.

Replace `REPLACE_WITH_A_LONG_LOCAL_PASSWORD` with a strong password you choose and keep private. It is for your local app account only; do not send it in chat or commit it to GitHub.

```sql
CREATE DATABASE IF NOT EXISTS vcation
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

CREATE USER IF NOT EXISTS 'vcation_app'@'localhost'
  IDENTIFIED BY 'REPLACE_WITH_A_LONG_LOCAL_PASSWORD';

ALTER USER 'vcation_app'@'localhost'
  IDENTIFIED BY 'REPLACE_WITH_A_LONG_LOCAL_PASSWORD';

GRANT ALL PRIVILEGES ON vcation.* TO 'vcation_app'@'localhost';
FLUSH PRIVILEGES;

SHOW DATABASES LIKE 'vcation';
SELECT user, host FROM mysql.user WHERE user = 'vcation_app';
```

The API uses Hibernate `ddl-auto: update`, so its JPA entities create/update the six application tables when the API connects. You do not need to manually create those tables.

## 5. Check Java and Maven

From PowerShell:

```powershell
java -version
mvn -version
```

The repository's backend uses Java 25 and Maven. If `mvn` is not recognised, install Apache Maven using the official Windows instructions, add its `bin` folder to PATH, and open a new PowerShell window:

https://maven.apache.org/install.html

## 6. Configure and start the Spring Boot API

Open PowerShell in the repository's `backend` folder. Example:

```powershell
cd C:\path\to\React-Travel\backend
```

Set the connection settings for this PowerShell session. Enter the same local app password you used in MySQL Workbench when prompted; it is not written into the repository.

```powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/vcation?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USERNAME = "vcation_app"
$securePassword = Read-Host "Enter the vcation_app local MySQL password" -AsSecureString
$pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
try {
  $env:DB_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
} finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
}

$randomBytes = New-Object byte[] 48
$randomGenerator = [System.Security.Cryptography.RandomNumberGenerator]::Create()
try {
  $randomGenerator.GetBytes($randomBytes)
  $env:VCATION_TOKEN_SECRET = [Convert]::ToBase64String($randomBytes)
} finally {
  $randomGenerator.Dispose()
}

$env:VCATION_ALLOWED_ORIGINS = "http://localhost:3000,http://localhost:3001,https://janani-shakthi.github.io"
$env:VCATION_AI_ENABLED = "false"
$env:VCATION_MAIL_ENABLED = "false"

mvn spring-boot:run
```

Keep this PowerShell window open while testing. The environment variables exist only in that window/session. The token signing secret is generated locally each time; test accounts may need to sign in again after restarting the API.

Expected startup: Spring Boot starts on port 8080 without a datasource/auth-secret error.

## 7. Verify database connectivity

Open a second PowerShell window:

```powershell
Invoke-RestMethod http://localhost:8080/api/v1/health
```

Expected JSON:

```json
{
  "status": "ok",
  "service": "vcation-api",
  "database": "connected"
}
```

If the endpoint returns HTTP 503, inspect the API console for a database connection error. Check that MySQL is running, port 3306 is listening, the schema/user/password are correct, and the application environment variables were set in the same PowerShell window where Maven was started.

## 8. Smoke-test registration, authentication, trips and itinerary fallback

Run this in the second PowerShell window after the health endpoint succeeds. It creates a disposable local test account and trip using a unique email.

```powershell
$base = "http://localhost:8080"
$email = "vcation.test.$(Get-Date -Format yyyyMMddHHmmss)@example.com"

$registerBody = @{
  name = "Vcation Local Test"
  email = $email
  password = "LocalDemoPass#2026"
} | ConvertTo-Json

$registered = Invoke-RestMethod -Uri "$base/api/v1/auth/register" -Method Post -ContentType "application/json" -Body $registerBody
$token = $registered.token
$headers = @{ Authorization = "Bearer $token" }

# A protected endpoint should reject a request without a bearer token.
try {
  Invoke-RestMethod -Uri "$base/api/v1/trips" -Method Get -ErrorAction Stop
  Write-Warning "Unexpected: protected trips endpoint accepted a request without a token."
} catch {
  Write-Host "Unauthenticated trips request rejected as expected."
}

# Login with the newly registered account.
$loginBody = @{ email = $email; password = "LocalDemoPass#2026" } | ConvertTo-Json
$loggedIn = Invoke-RestMethod -Uri "$base/api/v1/auth/login" -Method Post -ContentType "application/json" -Body $loginBody
$headers = @{ Authorization = "Bearer $($loggedIn.token)" }

# Create a trip.
$start = (Get-Date).AddDays(30).ToString("yyyy-MM-dd")
$end = (Get-Date).AddDays(33).ToString("yyyy-MM-dd")
$tripBody = @{
  name = "Local API smoke test"
  destination = "Kyoto"
  startDate = $start
  endDate = $end
  travellers = 2
  tripType = "Leisure"
  startingLocation = "Chennai"
  interestsJson = '["Culture","Food"]'
  budgetAmount = 50000
  currency = "INR"
} | ConvertTo-Json

$trip = Invoke-RestMethod -Uri "$base/api/v1/trips" -Method Post -Headers $headers -ContentType "application/json" -Body $tripBody
$trip
```

Save the returned `id`. Then test read, expense and itinerary preview:

```powershell
$tripId = $trip.id

# List trips
Invoke-RestMethod -Uri "$base/api/v1/trips" -Headers $headers

# Add an expense
$expenseBody = @{
  category = "Food"
  description = "Local API test meal"
  amount = 1250
  expenseDate = (Get-Date).ToString("yyyy-MM-dd")
} | ConvertTo-Json

Invoke-RestMethod -Uri "$base/api/v1/trips/$tripId/expenses" -Method Post -Headers $headers -ContentType "application/json" -Body $expenseBody

# Check budget/expense summary
Invoke-RestMethod -Uri "$base/api/v1/trips/$tripId/expenses/summary" -Headers $headers

# Preview a rule-based itinerary. AI is disabled, so this does not call an external AI service.
$preview = Invoke-RestMethod -Uri "$base/api/v1/trips/$tripId/itineraries/generate-preview" -Method Post -Headers $headers -ContentType "application/json" -Body "{}"
$preview
```

Expected:
- Registration and login return an access token.
- An unauthenticated trips request is rejected.
- The authenticated trip is returned and appears in the list.
- The expense is saved and included in the summary.
- Itinerary preview returns day-by-day content from the rule-based fallback.

## 9. Connect the React frontend to the local API

Create a file named `.env.local` in the **repository root** (next to `package.json`) with:

```env
REACT_APP_API_BASE_URL=http://localhost:8080
```

Then from the repository root, run:

```powershell
npm ci
npm start
```

Restart the React development server after adding or editing `.env.local`. Open the local Vcation URL printed by Create React App (the project may use the `/React-Travel` path).

Use **Register** to create a new local API account. The sign-in page should indicate secure account mode when the API base URL is configured. Create a trip in the UI, refresh the page and confirm the trip remains. In MySQL Workbench, refresh the `vcation` schema and inspect the `users`, `trips`, `expenses` and `itinerary_versions` tables.

Do not set the public GitHub Pages build variable to `localhost`; this URL is only for local React development.

## 10. AI and email: safe test boundary

- Keep `VCATION_AI_ENABLED=false` and `OPENAI_API_KEY` empty for the no-cost test.
- The rule-based itinerary preview should work without any AI key.
- A live OpenAI request requires a valid API key and may incur separate API usage charges. Do not enable it unless you deliberately choose to pay for a test.
- Keep `VCATION_MAIL_ENABLED=false` until SMTP is intentionally configured. Password-reset email delivery has not been live-tested.

## 11. Stop the services

- Stop React with `Ctrl+C` in the React terminal.
- Stop Spring Boot with `Ctrl+C` in the Maven terminal.
- MySQL runs as a Windows service; it can stay stopped when not needed. Use Services or `Stop-Service <MySQL service name>` if you intentionally want to stop it.

No cloud account or paid hosting is needed for this local integration test.
