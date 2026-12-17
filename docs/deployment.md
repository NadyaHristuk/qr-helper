# Local setup and deployment

[Back to project](../README.md)

## Local setup

Use Node.js 22, npm and a dedicated development PostgreSQL database (local or hosted, e.g. Neon).

```bash
npm ci
cp .env.example .env
```

Configure the following variables in `.env` (never commit real credentials):

| Variable | Purpose |
| --- | --- |
| DATABASE_URL | PostgreSQL connection string; use a development database for local testing |
| ADMIN_PASSWORD | Strong private shared admin password |
| APP_URL | Permanent HTTPS origin for printed Dynamic QR URLs (no path, credentials, query or fragment); leave unset in local development |
| DYNAMIC_QR_SERVICE_ORIGINS | Optional comma-separated additional application origins used to reject redirect loops |

For local development, keep `APP_URL` **unset** (remove or comment out the line in `.env`, rather than assigning an empty string). The admin will use the current browser origin for test URLs. `http://localhost:3000` cannot be assigned to `APP_URL` because the application requires HTTPS when it is explicitly set. Never print local or temporary preview URLs. For a deployed environment, set the intended durable HTTPS origin explicitly; Vercel otherwise uses the configured production-host fallback.

```bash
npm run db:push
npm run dev
```

Open `http://localhost:3000/ua` or `/en`. The admin dashboard is at `/<locale>/admin`. Use only synthetic customer data and non-sensitive QR values for demos.

## Verification

```bash
npm run check
npm audit --audit-level=moderate
```

The check script runs TypeScript, regression tests and the Next.js production build. GitHub Actions runs a separate dependency audit at the moderate threshold and validates the Prisma schema and CRUD operations in an isolated PostgreSQL 16 service. A passing audit is point-in-time evidence. Review any failed check; do not bypass a security failure to obtain a green badge. See [QA findings](qa-hardening.md).

## Preview and production

1. Connect the repository to a Vercel Next.js project.
2. Configure the environment variables separately for Preview and Production; avoid sharing the production database with preview tests.
3. Review the Prisma schema against the target database. The project currently uses `prisma db push`, not a migration history. Use a backup and review the schema changes before any production synchronization; never force destructive changes.
4. Build and test the chosen revision on Preview, including the editor, checkout with synthetic data, protected admin routes and Dynamic QR. Remove test data only from the test environment.
5. Once CI, dependency remediation and preview acceptance are complete, confirm the intended production branch (`main`) before deploying the approved revision. Confirm the production domain and smoke-test without exposing credentials.
6. Retain the previous deployment for rollback. Application rollback does not undo database schema changes; plan separately for schema compatibility.

Historical branches are retained for comparison. The existing configured demo address is [qr-helper-two.vercel.app](https://qr-helper-two.vercel.app); this runbook does not certify its current deployment, branch or database configuration.

Do not print Dynamic QR products using temporary Preview hostnames. A printed code depends on continued control of its canonical HTTPS domain.

## Commercial readiness

Before a real launch: introduce migration history and backup/restore procedures, stronger admin identity and rate limiting, data retention and privacy controls, production monitoring, merchant and carrier integration, and verified physical-print specifications. Current pricing and checkout are demonstrative only.
