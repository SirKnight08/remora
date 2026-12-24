# REMORA

REMORA is a voice-first, offline-first personal reminder companion for Android and iOS.

## Features

- Natural-language reminder draft parsing
- Offline SQLite reminder storage
- One-off and recurring reminder choices
- Text-to-speech preview and delivery
- Local notifications and snooze actions
- Today, reminder, history, create and settings experiences
- Sync-outbox records ready for cloud synchronization
- Optional Supabase client configuration
- Supabase schema and Row Level Security migration

## Run locally

```bash
npm install
npm run ios
npm run android
npm run web
npm test
```

## Native build readiness

The app uses Expo development-build compatible native modules. Generate native projects with:

```bash
npx expo prebuild
npm run ios
npm run android
```

Physical-device testing is still required for notification permissions, exact alarms, speech recognition, background behavior and battery restrictions.

## Latest delivery verification

- TypeScript and unit tests pass.
- Web production export succeeds.
- Native Android Gradle configuration resolves Expo modules, but full compilation requires network access to Maven repositories.

## Latest browser verification

- Onboarding completes.
- A natural-language reminder can be reviewed and saved.
- The saved reminder appears on Home.
- Reload preserves the reminder in browser local storage.
- Web uses a single-page build for Expo Router hydration.

## Supabase setup

1. Copy `.env.example` to `.env`.
2. Add the public Supabase project URL and anon key.
3. Apply `supabase/migrations/202612230001_initial_remora.sql`.
4. Enable email authentication in the Supabase dashboard.

Never add a Supabase service-role key to the app.

The configured test project is `remora` (project ref `rjukddmruvdexgtyltxm`). The migration and account-deletion function are deployed.

## Platform limitations

Native background speech is not guaranteed when iOS or Android background execution limits apply. The app uses local notifications as a fallback and speaks reminder content when it is foregrounded or opened.

The implementation source of truth is retained in [PRD.md](./PRD.md).

## Dependency security status

Production dependency audit currently reports advisories in transitive Expo/config tooling. No broad forced upgrade is applied because it would change SDK compatibility; CI and local checks remain the release gate until a compatible SDK upgrade is independently verified.
