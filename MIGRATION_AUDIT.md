# Resolute Plan — Neon migration audit

Branch: feat/elite-performance-ui-cloudflare-neon-20261226
Target: isolated Cloudflare Pages prelaunch + Cloudflare Worker + Neon Auth + Neon PostgreSQL/Data API + Cloudflare R2.

## Provider audit

- Application source and package manifest have no Supabase client import or dependency.
- Legacy client initializers, old environment configuration and legacy SQL migration directory were removed from the active application tree.
- Repository code searches on this branch return zero matches for the retired provider name, package import, environment-variable prefix, and old hosted API domain.
- Prelaunch configuration uses Neon Auth, the Resolute Plan Cloudflare Worker API, and Expo config for native builds.

## Current application services

- Authentication: Neon Managed Auth / Better Auth.
- Data access: Neon Data API through `src/lib/neon-data.ts`.
- API boundary: `resolute-plan-api-prelaunch` Cloudflare Worker proxies authenticated PostgREST requests to the Neon Data API.
- Profile images: Cloudflare R2 bucket `resolute-plan-avatars-prelaunch`, accessed through authenticated Worker upload/delete routes.
- User-owned database tables have RLS enabled; the prelaunch database audit verified RLS on all 20 public tables.
- Signup creates the user's profile and settings after the first authenticated session.

## Notification processing

- Removed calls to three missing database RPCs from the app service layer.
- Replaced them with authenticated, per-user Neon queries for due Resolve reminders, milestone deadlines, scheduled habit reminders and opt-in daily motivation from Ronzae.
- Added notification deduplication keys with a unique per-user index to prevent repeat alerts on subsequent app launches.
- New notification records attempt Expo push delivery when the user has push enabled, a registered device token, and is outside configured quiet hours.
- Processing runs when the authenticated app session is established. Native scheduled habit notifications remain available through Expo Notifications. A separate server-side cron sender is not part of this prelaunch milestone yet.

## Prelaunch resources

- Neon project: `polished-dust-00952024`
- Neon branch: `br-noisy-paper-bo524vhl`
- Database: `resolute_plan`
- Cloudflare Pages project: `resolute-plan-prelaunch`
- Cloudflare API Worker: `resolute-plan-api-prelaunch`
- R2 bucket: `resolute-plan-avatars-prelaunch`
- Schema migrations: `neon/migrations/002_app_services_and_rls.sql`, `neon/migrations/003_notification_deduplication.sql`

## Verification still required

- Complete a live registration, email OTP, sign-in, session restore, and sign-out test.
- Test CRUD and cross-user isolation with two separate test accounts.
- Test avatar upload, public image retrieval, and owner-only deletion.
- Verify Expo push delivery on a physical development build and native session persistence.

All changes remain on the dedicated prelaunch branch/resources. No production application or production database was modified.
