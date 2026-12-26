# REMORA Implementation Audit

## Architecture

REMORA is an Expo Router, React Native, and TypeScript application for Android, iOS, and web. It uses:

- Expo Router for navigation
- Expo SQLite for native local persistence
- Browser local storage for web persistence
- Expo Notifications for local scheduling
- Expo Speech for text-to-speech
- Expo Speech Recognition for explicit voice input
- Supabase Auth and PostgreSQL with Row Level Security for optional cloud sync
- Zod for structured reminder validation at network boundaries

## Verified implementation status

Working in the current codebase:

- Text and voice-assisted reminder drafts
- Review-before-save natural-language reminder creation
- Local reminder persistence on native and web
- One-time, daily, weekday, weekly, monthly, and yearly recurrence selections
- Complete, snooze, move-to-tomorrow, edit, and delete actions
- Reminder, history, settings, onboarding, authentication, and feedback screens
- Device voice selection and text-to-speech preview
- Quiet-hours and missed-reminder policy helpers
- Optional Supabase authentication and outbox queue
- Data export and account-data deletion controls

## Known incomplete areas

- Native recurrence and occurrence history are not stored in a separate occurrence table on the client.
- Sync is an outbox upload implementation, not bidirectional reconciliation.
- Cloud sync does not yet pull remote reminders or tombstones safely.
- Automatic sync-on-launch and connectivity-triggered sync are not implemented.
- Notification identifiers are not tracked per reminder, so reconciliation currently uses broad notification cancellation.
- Browser speech recognition availability and native physical-device behavior require real-device verification.
- Android exact-alarm behavior, iOS background delivery, notification response handling, and background speech limitations are platform-dependent.
- PWA installation, offline service workers, and update caching are not verified.
- Native builds require credentials and a real development workflow.

## Highest-priority next work

1. Replace client notification reconciliation with tracked notification identifiers.
2. Add native occurrence and history persistence.
3. Implement bidirectional sync with revisions, tombstones, and conflict UI.
4. Expand parser coverage and add timezone/DST test cases.
5. Add Android/iOS notification response handling and acknowledged-completion actions.
6. Build and verify native artifacts with real devices.
