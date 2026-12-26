# Resolute Plan — Neon migration audit

Branch: feat/elite-performance-ui-cloudflare-neon-20261226
Migration target: isolated Cloudflare Pages prelaunch + Cloudflare Worker + Neon Auth + Neon PostgreSQL/Data API.

## Application code

- Removed the legacy database SDK dependency and package lock reference.
- Removed both legacy client initializers and all legacy provider configuration values from `app.json`.
- Removed the old SQL migration directory and provider-specific setup scripts from this branch.
- Authentication now uses the official `@neon/neon-js` Managed Better Auth client.
- Profile, settings, goals, milestones, habits, achievements, analytics, notifications, journal, reminder, and activity services now use the Neon Data API client.
- The Neon Data API client targets the Cloudflare Worker proxy; the Worker forwards authenticated PostgREST requests to the isolated Neon prelaunch branch.
- User-owned tables have row-level security enabled with owner policies based on `auth.user_id()`.

## Cloud resources

- Neon project: `polished-dust-00952024`
- Neon branch: `br-noisy-paper-bo524vhl`
- Database: `resolute_plan`
- Neon Auth and Neon Data API are provisioned on the prelaunch branch.
- Cloudflare Worker: `resolute-plan-api-prelaunch`
- Cloudflare Pages project: `resolute-plan-prelaunch`

## Remaining verification

- Run a full build and browser-level signup, email OTP, session restore, and sign-out test.
- Verify authenticated CRUD operations through the Worker against the Neon Data API with two separate user accounts.
- Complete avatar upload using Cloudflare/Neon object storage; this is not yet a verified end-to-end flow.
- Complete the native Expo authentication/session persistence test separately from the Vite browser flow.

No production application or production database has been modified by this migration.
