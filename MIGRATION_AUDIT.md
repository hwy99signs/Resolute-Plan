# Resolute Plan — Neon migration audit

Branch: feat/elite-performance-ui-cloudflare-neon-20261226
Target: isolated Cloudflare Pages prelaunch + Cloudflare Worker + Neon Auth + Neon PostgreSQL/Data API + Cloudflare R2.

## Removed from the application path

- No provider-specific database client remains in application source.
- Removed the legacy SDK dependency, old client initializers, legacy SQL migration folder, and old environment configuration.
- Repository code search on this branch returns zero matches for the retired provider name, package import, environment variable prefix, and old hosted API domain.
- No old provider URL or key is configured in `app.json` or the Pages prelaunch environment.

## Current application services

- Authentication: official `@neon/neon-js` Managed Better Auth client.
- Data access: Neon Data API through `src/lib/neon-data.ts`.
- API boundary: `resolute-plan-api-prelaunch` Cloudflare Worker proxies authenticated PostgREST requests to the Neon Data API.
- Profile images: Cloudflare R2 bucket `resolute-plan-avatars-prelaunch`, accessed through authenticated Worker upload/delete routes.
- Services migrated to Neon: profiles, settings, goals/resolves, milestones, habits, achievements, analytics, activity, notifications, reminders, journal, templates, admin, and push-notification registration.
- User-owned database tables have RLS enabled. Policies compare each row's owner ID to the JWT subject through `auth.user_id()`.
- Signup creates the user's profile and settings after the first authenticated session, avoiding direct writes to Neon-managed auth tables.

## Prelaunch resources

- Neon project: `polished-dust-00952024`
- Neon branch: `br-noisy-paper-bo524vhl`
- Database: `resolute_plan`
- Cloudflare Pages project: `resolute-plan-prelaunch`
- Cloudflare Worker: `resolute-plan-api-prelaunch`
- R2 bucket: `resolute-plan-avatars-prelaunch`
- Versioned schema migration: `neon/migrations/002_app_services_and_rls.sql`

## Verification still required

- Complete a live registration, email OTP, sign-in, session restore, and sign-out test.
- Test CRUD and cross-user isolation with two separate test accounts.
- Test avatar upload, public image retrieval, and owner-only deletion.
- Run a native Expo build and verify native session persistence independently of the Vite web preview.

All changes remain on the dedicated prelaunch branch/resources. No production application or production database was modified.
