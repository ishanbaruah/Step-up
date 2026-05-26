# StepUp — Workplace Wellness MVP (v2)

A local-only mobile app built with React Native + Expo (SDK 54). Simulates a workplace step-challenge and wellness experience with onboarding, health trackers, challenges, programs, community feed, and activity logging.

## How to Run

```bash
cd ~/Desktop/AdvantageFit
npx expo start
```

Scan the QR code with Expo Go on your phone, or press `i`/`a` for simulator/emulator.

## What's New in v2

- **Home/Summary**: Water tracker (+/- glasses), sleep tracker (presets), calorie tracker (consumed + burned), active challenges strip, upcoming mental-health events, and a "Need support?" button.
- **Challenges**: Three-tab layout (Current / Upcoming / Past) with dedicated detail screens for each.
- **Programs**: Real content — company wellness courses, programs, and offers with Enroll/Redeem toggle.
- **Community**: Activity feed with cheer (heart) toggle and a composer to share activities.
- **Activity Logger (+)**: Replaces the old random-sync. Log Run/Cycle/Trek/Hike/Walk with duration and distance. Computes steps and calories, updates the leaderboard, and optionally posts to Community.
- **Support Screen**: Placeholder crisis/mental-health resources with TODO markers for real data.

## Project Structure

```
src/
├── data/
│   ├── types.ts          # All TypeScript interfaces
│   ├── seed.ts           # Seed data (v1 + v2) + seedIfNeeded()
│   └── constants.ts      # Activity type factors (steps/km, cal/min)
├── navigation/
│   ├── types.ts          # Navigation param list
│   └── MainTabs.tsx      # Bottom tab navigator (5 functional tabs)
├── screens/
│   ├── AuthScreen.tsx            # Stubbed SSO
│   ├── OnboardingScreen.tsx      # 4-step onboarding
│   ├── HomeScreen.tsx            # Summary + trackers + strips + SOS
│   ├── ChallengesScreen.tsx      # 3-tab challenges (Current/Upcoming/Past)
│   ├── ChallengeDetailScreen.tsx # Current challenge + leaderboard
│   ├── UpcomingDetailScreen.tsx  # Upcoming challenge + roster + Join
│   ├── PastDetailScreen.tsx      # Past challenge + final leaderboard
│   ├── ProgramsScreen.tsx        # Programs list
│   ├── ProgramDetailScreen.tsx   # Program detail + Enroll/Redeem
│   ├── CommunityScreen.tsx       # Feed + cheer + composer
│   ├── ActivityLoggerScreen.tsx  # Log activity modal (replaces sync)
│   ├── SupportScreen.tsx         # Crisis resources (TODO placeholders)
│   ├── EventDetailScreen.tsx     # Mental-health event detail
│   └── ComingSoonScreen.tsx      # (unused in v2, kept for reference)
└── storage.ts            # AsyncStorage JSON helper
```

## Where Seed Data Lives

All seed data is in `src/data/seed.ts`. Two flags gate seeding:
- `@stepup_seeded` — v1 user + participants (written once)
- `@stepup_v2_seeded` — challenges (with status), water/sleep/calories, events, programs, community posts

To reset everything, clear AsyncStorage (delete the app from simulator).

## What's Stubbed

- **Auth**: "Sign in with SSO" just navigates to onboarding.
- **Program enrollment**: Local toggle only — no real enrolment or payment.
- **Support resources**: Placeholder array with TODO comment. No real phone numbers or organisations — must be replaced with verified local resources before use.
- **Event RSVP**: "Interested" toggle held in component state only.

## What's Out of Scope

- Rewards / gift cards / points redemption
- Badges / streak bonuses
- HR admin dashboard
- Real health-tracker integrations (Apple Health, Google Fit)
- Real SSO / authentication
- Real chat / DMs / push notifications
- Real video playback for courses
- Real payments for offers

This is a local, no-backend demo MVP.
