# REMORA presentation checklist

## Brand and identity

- [x] Create a recognizable REMORA brand mark
- [x] Replace the plain “R” fallback in key surfaces
- [x] Generate branded app, splash, favicon and adaptive-icon assets
- [ ] Review the wordmark in legal/store-size contexts
- [ ] Run a final brand review at 16 px, 32 px, 1024 px and splash sizes

## Intro and onboarding

- [x] Add animated brand presentation
- [x] Add animated companion orb
- [x] Add identity selection
- [x] Add voice-style selection
- [x] Explain background-speech limitations
- [ ] Add Skip and optional sample-reminder action
- [ ] Test onboarding on a real small-phone viewport
- [x] Respect reduced-motion preferences for intro, companion orb and voice waveform

## Voice experience

- [x] Add animated voice waveform
- [x] Add speaking-state feedback
- [x] Preview installed device voices
- [x] Allow a voice to be selected
- [x] Use the selected voice for reminder playback
- [x] Add voice progress and stop controls
- [x] Show a live transcript while a reminder is spoken
- [ ] Test voice quality and availability on physical iOS/Android devices

## Visual system

- [x] Add a cohesive lavender-blue palette
- [x] Add translucent/glass-style cards
- [x] Add soft shadows and restrained borders
- [x] Improve Create, Reminder, History and Settings hierarchy
- [x] Add dark-mode-specific glass treatments across the main screens and forms
- [x] Check key light/dark text and accent palette pairs against WCAG AA contrast
- [ ] Validate scalable text and all control contrast across device sizes
- [ ] Add haptic and motion feedback consistently
- [ ] Remove remaining scaffold typography/assets

## Icons and navigation

- [x] Replace empty tab placeholders with system icons
- [x] Add a prominent Create tab
- [ ] Replace system icons with a custom REMORA icon set if needed
- [ ] Validate bottom-tab labels and touch targets on Android and iOS
- [x] Keep active and inactive tab icons visible with clear contrast

## App icon and splash

- [x] Generate branded icon PNGs
- [x] Update favicon and splash asset
- [x] Update Android foreground/background assets
- [ ] Inspect icons on an actual iOS home screen
- [ ] Inspect adaptive icon on multiple Android launchers
- [ ] Complete store screenshots and feature artwork

## Device verification

- [ ] Install on a real iPhone
- [ ] Install on a real Android device
- [ ] Test notification permission flows
- [ ] Test locked/background/terminated delivery
- [ ] Test speech recognition permissions
- [ ] Test text-to-speech voices
- [ ] Test quiet hours and DND interaction
- [ ] Test exact-alarm behavior and battery restrictions
- [ ] Test offline mode and cloud sync

## Release gates

- [x] TypeScript validation
- [x] Unit tests
- [x] Web export
- [x] GitHub Actions CI
- [ ] Physical-device test matrix
- [ ] Accessibility audit
- [ ] Supabase cross-user RLS test
- [ ] Store privacy disclosures and release signing
