# Resolute Plan — Cloudflare + Neon prelaunch architecture

## Current source
- GitHub repository: hwy99signs/Resolute-Plan
- Starting branch: backend-integration
- Active build branch: feat/elite-performance-ui-cloudflare-neon-20261226
- Existing client: React Native 0.81 / Expo SDK 54, plus a Vite web entry point.

## Prelaunch resources
- Neon project: Resolute Plan Prelaunch
- Region: aws-us-east-2
- Database: resolute_plan
- Isolated branches: development-ui and prelaunch-database
- Initial schema is versioned in database/migrations/001_initial_resolute_schema.sql.

## UI direction
Elite Performance: near-black forest green, emerald action color, warm gold highlights, high-contrast readable text, dark cards, and a labeled five-item mobile navigation.

The eight primary product surfaces are:
1. Home / achievement dashboard
2. Goals list
3. Goal detail and milestones
4. Today's priorities
5. Habit tracker
6. Performance analytics
7. AI coach
8. Achievements

## Identity and data migration safety
The current app is coupled to Supabase Auth and Supabase data services. Existing users must not be locked out or have their data orphaned. During prelaunch, retain the current Supabase identity provider as the identity source and use the existing UUID as the stable user key in Neon. Migrate application data only after a field-by-field schema mapping, row-count reconciliation, and user-level test. Do not remove Supabase Auth or its current production data path until the Neon-backed sign-in and data workflows have been verified end-to-end and the owner approves cutover.

## Deployment safety
- Build and test from the feature branch.
- Use a dedicated Cloudflare prelaunch Worker and prelaunch-only secrets/bindings.
- Never bind this prelaunch Worker to EPSCIE production services or production user data.
- No production deploy, live-user migration, or production DNS change without owner approval.
- Verify the full path: mobile/web client -> Cloudflare API -> identity verification -> Neon query -> response.

## Remaining implementation work
- Add Cloudflare Worker API and connect its Neon prelaunch database binding.
- Refactor the app data services from direct Supabase table access to the Cloudflare API in controlled stages.
- Complete the eight-screen UI pass and test on Android and web.
- Add CI checks, build logs, preview URL, and runtime health checks.
