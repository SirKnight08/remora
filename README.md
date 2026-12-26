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

Establish an occurrence-centered data model earlier

Keep reminder templates separate from occurrence records
Store every scheduled, delivered, completed, snoozed, missed, and auto-handled event
Avoid treating a reminder status as the complete history
Make the repository/service layer the only database boundary

Remove direct SQLite/Supabase orchestration from UI providers
Add typed repositories for reminders, preferences, occurrences, and sync
Validate persisted and network data with Zod
Centralize notification reconciliation

Maintain a deterministic schedule derived from local occurrence records
Reconcile after every save, delete, snooze, completion, launch, reboot, permission change, and timezone change
Track notification identifiers instead of cancelling all notifications
Implement real offline synchronization

Stable UUIDs
Revision numbers
Updated timestamps
Soft-delete tombstones
Idempotency keys
Local-first pull/push reconciliation
Explicit conflict UI rather than blind last-write-wins behavior
Automatic retry and background-aware sync
Test recurrence and policies more rigorously

DST transitions
Ambiguous/nonexistent local times
Month-end and leap-year cases
Weekends and weekday recurrence
Timezone changes
Missed-policy behavior
App-kill and sync-retry scenarios
Separate MVP from future ambition

First release should be “create, schedule, notify, complete, snooze, offline storage”
Then add voice parsing and recognition
Then cloud sync and conflict handling
Then briefings and richer acknowledgement
This would have prevented the current partial implementation of several complex PRD areas
Fix lint and release tooling before feature expansion

Add a proper ESLint configuration
Resolve immutable and set-state issues
Add CI with tests, typecheck, lint, Expo Doctor, secret scanning, and dependency review
Run native builds on a real development workflow rather than browser verification alone
and if possible always provide

# REMORA — PRODUCT COMPLETION, QUALITY AUDIT & SKYTECH APPHUB READINESS

You are working exclusively on my existing REMORA AI Voice Reminder project.

REMORA is my voice-first personal reminder companion. It is a separate product with its own source code, repository, database configuration, deployment and release lifecycle.

SkyTech AppHub is another independent project. It will serve as the private marketplace where I publish and distribute REMORA and my other applications.

Your assignment is to continue developing REMORA, improve its quality and prepare it for independent release and future distribution through SkyTech AppHub.

IMPORTANT:

- Do not stop or replace the existing project.
- Do not create a new project from scratch.
- Do not migrate REMORA into the AppHub repository.
- Do not modify the AppHub repository.
- Do not remove existing working functionality.
- Inspect the current implementation before making changes.
- Preserve the existing technology stack unless a change is genuinely necessary and justified.

## PHASE 1 — Understand the existing project

Inspect the complete existing project and establish:

1. Current technology stack and architecture.
2. Existing features and their implementation status.
3. Current frontend and backend.
4. Database and authentication configuration.
5. Voice recognition and text-to-speech implementation.
6. Notification and background-task implementation.
7. Offline storage and synchronization.
8. Existing integrations and external dependencies.
9. Current deployment and build configuration.
10. Existing bugs, incomplete features and security weaknesses.

Do not assume a feature works merely because its UI exists.

Create a practical implementation audit and identify the most important outstanding work.

## PHASE 2 — Complete REMORA's core experience

REMORA should feel like a genuinely useful voice-first personal assistant, not simply a conventional reminder form with a microphone button.

Preserve and complete the following capabilities:

### A. Voice-first interaction

- Allow users to create reminders using natural speech.
- Convert speech into structured reminder information.
- Confirm the interpreted reminder before saving when necessary.
- Support text input as an alternative.
- Provide spoken responses using text-to-speech.
- Allow users to configure voice, language and speech preferences where supported.
- Handle microphone permissions and recognition failures gracefully.

### B. Natural-language reminders

Support expressions such as:

- Remind me to call someone tomorrow morning.
- Remind me every Monday to review my tasks.
- Remind me to take something in 30 minutes.
- Remind me about my meeting two days before.
- Remind me every month to pay my bills.

Handle dates, times, recurring schedules, time zones and ambiguous expressions carefully.

Never silently create a reminder at an incorrectly interpreted time.

### C. Reminder intelligence

Implement or complete:

- One-time reminders.
- Recurring reminders.
- Priority levels.
- Categories and labels.
- Snooze and reschedule.
- Complete, dismiss and delete actions.
- Upcoming reminders.
- Reminder history.
- Daily and morning briefings.
- Configurable quiet hours.

### D. Conversational completion detection

REMORA should recognise when a user has completed a reminder through conversation where the context clearly indicates completion.

Where supported integrations exist, it may also use integration events to detect completion.

Do not claim that an external task was completed without reliable evidence.

### E. Unanswered reminders

Implement configurable handling for reminders that receive no response.

Support policies such as:

- Retry after a configurable interval.
- Snooze automatically.
- Escalate notification priority where supported.
- Keep the reminder pending.
- Stop after a configurable number of attempts.

Allow the user to configure these behaviours.

### F. Offline-first reliability

Where supported by the existing architecture:

- Persist reminders locally.
- Allow core reminder management without internet.
- Synchronise changes when connectivity returns.
- Resolve synchronization conflicts safely.
- Avoid duplicate reminders and duplicate notifications.
- Preserve reminder data across app restarts.

## PHASE 3 — Mobile and platform readiness

Inspect the current architecture before deciding which build targets it can genuinely support.

Prepare and test the appropriate release paths:

### Web/PWA

- Responsive mobile interface.
- Installable PWA where supported.
- Web app manifest.
- Application icons.
- Offline fallback.
- Appropriate caching and update behaviour.

### Android

- Production-ready Android build configuration.
- Correct application ID and versioning.
- Notification permissions and behaviour.
- Microphone and speech permissions.
- Background execution limitations handled appropriately.
- APK or AAB build process documented and tested.

### iOS

- Appropriate iOS build configuration.
- Microphone and notification permission descriptions.
- Background execution behaviour within Apple's supported limits.
- TestFlight preparation.
- Required signing and Apple developer configuration documented.

Do not claim native Android or iOS functionality is complete if only a web interface exists.

Respect operating-system restrictions on background execution, notifications and microphone access.

## PHASE 4 — Premium product UI/UX

Continue improving the existing design rather than replacing it unnecessarily.

Design direction:

- Premium, modern interface.
- Refined glassmorphism.
- Transparent navigation and carefully controlled blur.
- Beautiful typography.
- Clear visual hierarchy.
- Smooth animations.
- Responsive mobile layouts.
- Intuitive voice interaction.
- Excellent light and dark mode support if already planned.
- Accessible contrast and touch targets.

The voice interaction should be a central experience, not a secondary feature hidden behind several screens.

Review every major screen on desktop and mobile.

Remove placeholder content and non-functional controls.

## PHASE 5 — Security, privacy and reliability

Audit and address:

- Authentication and authorization.
- Secure session management.
- Database access controls and RLS where applicable.
- API input validation.
- Secret and credential protection.
- Microphone permission handling.
- User data privacy.
- Secure local storage.
- Safe synchronization.
- Rate limiting where applicable.
- Dependency vulnerabilities.
- Error handling and recovery.

Never commit API keys, service-role credentials, passwords, signing keys or private tokens.

Do not send private user conversations or voice recordings to external AI services without an explicitly configured and disclosed integration.

## PHASE 6 — Prepare REMORA for SkyTech AppHub

REMORA must remain a completely separate application and repository.

Prepare an integration-ready release package containing:

1. Application name: REMORA.
2. Stable application slug: remora.
3. Application description.
4. Application icon.
5. Screenshots.
6. Current version.
7. Release notes.
8. Supported platforms.
9. Web application URL, when available.
10. Android release artifact and download information, when available.
11. iOS TestFlight link, when available.
12. Minimum supported OS/platform requirements.
13. Known limitations.
14. Installation instructions.

Create a documented release metadata file, for example `apphub-release.json`, using a clearly documented schema.

Do not invent URLs, build numbers, screenshots, download links or release credentials.

Do not upload source code or secrets to AppHub.

Do not assume AppHub has a publishing API. First document the integration contract and prepare the release package so it can be registered through AppHub's administrator interface when that functionality is ready.

Keep release assets and version history organised.

## PHASE 7 — Testing and release verification

Test the actual functionality, not just whether pages load.

Include:

- Voice recognition tests.
- Natural-language date/time interpretation tests.
- Reminder creation and editing.
- Recurring reminder tests.
- Notification scheduling tests.
- Snooze and completion tests.
- Offline persistence tests.
- Synchronization tests.
- Authentication and authorization tests.
- Mobile responsiveness.
- Production build tests.

Document any tests that require a real Android or iOS device and cannot be verified in the current environment.

## PHASE 8 — GitHub and deployment

Continue using the existing REMORA GitHub repository.

- Check the current branch and working tree.
- Preserve existing work.
- Commit logical changes.
- Push changes to the existing repository.
- Do not create a duplicate repository.
- Do not make the repository public.
- Do not expose secrets in commits or logs.
- Deploy only through the existing intended deployment configuration.
- Ask before paid services, destructive operations or irreversible changes.

Minimise unnecessary builds, package installations, repeated scans and expensive API usage.

## PHASE 9 — Final report

At completion, provide a concise but detailed report containing:

1. Existing project architecture.
2. Features already working.
3. Features completed or improved.
4. Features still incomplete.
5. Security and privacy findings.
6. Web/PWA readiness.
7. Android readiness.
8. iOS readiness.
9. Current deployment URL, if available.
10. GitHub repository and latest commit.
11. REMORA release version.
12. AppHub integration readiness.
13. Any credentials or external provider configuration still required.
14. The exact steps needed for me to publish REMORA in SkyTech AppHub.

Do not report an item as complete unless you have evidence that it works.

## FINAL PRIORITY

Make REMORA a reliable, polished and genuinely useful voice-first reminder application.

Prepare it for distribution through SkyTech AppHub, but keep its development, repository, backend and release lifecycle independent.

Do not sacrifice the quality of REMORA just to rush an AppHub integration.
