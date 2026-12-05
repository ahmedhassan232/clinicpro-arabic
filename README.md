# ClinicPro — Healthcare OS for Egypt

Premium multi-tenant clinic management SaaS: Next.js App Router (frontend + backend), PostgreSQL + Drizzle, Arabic-first RTL, EGP-first finance.

## Quick start (no Docker)
```bash
npm install
# Create a local development database and set DATABASE_URL in .env.
npx drizzle-kit push
npm run seed
npm run dev
```
`npm run seed` idempotently creates missing plans and specialties. Demo organizations are created only when `SEED_DEMO=true` in development. Demo users additionally require `CLINICPRO_SEED_DEMO_USERS=true` and `CLINICPRO_DEMO_PASSWORD` (at least 12 characters). Never point local development at production data. The public plans endpoint does not write to the database.

## Reset selected clinics' operational data
`npm run reset:clinic -- --backup-only` creates a unique custom-format database backup outside the project and verifies it with `pg_restore --list`; the adjacent manifest binds the archive checksum and database host, port, and name. `npm run reset:clinic -- --organization-ids=1,2,3,4 --dry-run` runs counts in a read-only transaction and rolls it back. Both modes require `RESET_TARGET_ENV=development`, `RESET_EXPECTED_DATABASE` matching the database name, and `RESET_ALLOW_REMOTE_DEVELOPMENT=true` for a non-loopback host. Neither mode deletes data. Execution requires a separate explicit approval plus `--execute --confirm-delete --confirm-organization-ids=1,2,3,4 --plan-hash=<dry-run-hash> --backup-file=<verified-dump-path>`; the script revalidates the backup manifest and target before any delete. Audit logs, users, memberships, sessions, organizations, branches, roles, settings, subscriptions, system catalogs, support tickets, and platform billing are preserved.

## First platform administrator
Create the database schema first, then set `DATABASE_URL`, `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD` (at least 12 characters), and optionally `SUPER_ADMIN_NAME` in a trusted local shell or deployment secret store. Run `node scripts/create-super-admin.mjs` once. The script refuses to overwrite an existing account and does not print the password or hash. Do not enable demo-user seeding in production.

## Routes (136 pages)
- Public: `/`, `/product/[slug]` (18), `/specialties/[slug]` (30), `/solutions/[slug]` (10), `/pricing`, `/pricing/compare`, `/pricing/faq`, `/about`, `/contact`, `/book-demo`, `/faq`, `/blog/[slug]`, `/case-studies/[slug]`, `/integrations`, `/security`, `/privacy`, `/terms`, `/refund-policy`, `/support`, `/help-center`, `/careers`, `/partners`, `/download/*`
- Auth: `/login`, `/register/*`, `/forgot-password`, `/reset-password`, `/verify-*`, `/onboarding`
- Dashboards (Arabic RTL, reference-style): `/app/dashboard`, `/app/[section]` (25 sections), `/portal/[section]` (13), `/admin/dashboard`, `/admin/[section]` (25)
- API v1: `/api/v1/{auth,doctors,patients,appointments,invoices,plans,contact,demo,support}` + `/api/docs`

## Architecture
- `src/app` — routes (public LTR/RTL + RTL dashboards)
- `src/components/{site,landing,dash,clinicdash,providers}` — design system
- `src/lib/{content,auth,seed,utils}` — catalogs, sessions, seed
- `src/db/schema.ts` — 40 tables, tenant-aware FKs, Decimal money, UTC timestamps
- Tenant isolation: org scope derived server-side from memberships; overlap guard on appointments (409); idempotent finance.

## Deploy (Vercel)
- Configure `DATABASE_URL` and `SUPER_ADMIN_EMAIL` / `SUPER_ADMIN_PASSWORD` as protected Vercel environment variables. Run reviewed, non-destructive schema changes against a verified development database before applying them to production; do not run `drizzle-kit push` against production without an approved migration plan.
- Apply the additive `drizzle/0000_rate_limits.sql` and `drizzle/0001_patient_branch.sql` changes to a verified development database first. Configure `RATE_LIMIT_SECRET` as a protected secret with at least 32 characters in production; local development generates an ephemeral key if omitted. Do not use a production database during local testing.
- Demo organization fixtures are opt-in: set `SEED_DEMO=true` before running `npm run seed` in an isolated development database. The default seed only ensures core plans and specialties; demo users additionally require `CLINICPRO_SEED_DEMO_USERS=true`.
- Clinic cleanup is tenant-scoped and never defaults to execution: set `RESET_TARGET_ENV=development` and `RESET_EXPECTED_DATABASE` to the verified development DB name. For a remote development DB, also set `RESET_ALLOW_REMOTE_DEVELOPMENT=true` only after confirming the host. Create/verify a backup with `--backup-only`, then review scoped counts with `--organization-ids=1,2,3,4 --dry-run`. Execution additionally requires `--execute --confirm-delete --confirm-organization-ids=1,2,3,4 --plan-hash=<dry-run-hash> --backup-file=<verified-custom-format-dump>`; keep the backup outside the repository. Never point it at production.
- Deploy the Next.js app to Vercel and use a managed PostgreSQL provider. Create the first super admin with `node scripts/create-super-admin.mjs` from a trusted environment. Use HTTPS in production; the session cookie is secure only there.
- Set `RESEND_API_KEY`, `AUTH_EMAIL_FROM`, and an HTTPS `APP_BASE_URL` for password-reset email delivery. Reset tokens are never returned by the production API.
- Rate-limit identifiers are HMACed before storage; the database-backed counters are shared across serverless instances.

## Security
Passwords use bcryptjs with per-password salts and legacy SHA-256 hashes are upgraded after successful login. Database-backed sessions store only token digests and expire after 14 days. Admin, clinic, and patient routes are server-guarded. Tenant and branch scopes are derived server-side from active memberships.

## Security checks
Run `npm run test:security` for database-independent unit checks. For live HTTP checks, set `TEST_BASE_URL` to an isolated local app; add `TEST_ENABLE_DB_CHECKS=true` only when that app is connected to a development database because those checks consume PostgreSQL rate-limit counters.
