# Resolute Plan — Supabase to Neon migration audit

Branch: feat/elite-performance-ui-cloudflare-neon-20261226
Audited commit: 824a7afd898cf7b243fb000154466a76a91a6dd1

## Active web application path

The Cloudflare Pages/Vite entry point is `src/main.tsx` → `src/App.tsx`. The new Vite UI did not previously import Supabase or call Supabase APIs. Its profile control used a hard-coded demo identity. This migration adds a Neon Managed Auth client and connects the existing profile control to Neon email/password sign-in, account creation, email OTP verification, session restoration, and sign-out.

## Legacy Expo/native path still requiring migration

The repository also contains a separate Expo Router application. Its `app/_layout.tsx`, `app/auth.tsx`, `src/contexts/AuthContext.tsx`, `src/services/*`, and `src/hooks/*` still include Supabase-backed code. `app.json` also contains Supabase URL/anon-key settings. These files are not imported by the Vite entry point, but they remain an active legacy native path and must be migrated before the repository can be described as fully Supabase-free.

## Supabase call inventory found

- Client initialization: `src/lib/supabase.ts`, `src/lib/supabase.native.ts`
- Authentication: `src/services/auth.service.ts`, `src/contexts/AuthContext.tsx`
- Data access: achievements, activity_log, admin_users, profiles, resolves, milestones, analytics, habits, habit_schedules, habit_completions, journal_entries, notifications, reminders
- Storage: avatar bucket operations in `src/services/storage.service.ts`
- Realtime: notification subscription in `src/hooks/useNotifications.ts`
- RPCs: analytics streak update and notification processing/sending functions
- Environment/config: Supabase URL and anon key in `app.json`; Supabase env lookups in both client initializers

## Neon Auth target

The frontend expects the public prelaunch Neon Auth base URL in the Pages environment as `VITE_NEON_AUTH_URL`; deployment configuration must set this value before sign-in can be tested. The frontend uses browser cookie sessions and does not contain a database connection string. Neon Auth is configured to require email OTP verification at signup. The Worker API and data-service migration are separate follow-on work; no UI data calls are redirected until those endpoints and ownership checks are verified.
