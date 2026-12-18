# OpinMind

OpinMind is a React and TypeScript marketing-intelligence workspace. The application uses Vite, React Router, Firebase Authentication, and Cloud Firestore. The external AI provider is not connected.

## Requirements

- Node.js 20 or later
- pnpm
- A Firebase Web App with Email/Password Authentication and Cloud Firestore configured
- A registered App Check web app and its reCAPTCHA Enterprise site key for normal (non-emulator) development

Firebase Storage is not required by the current application. Cloud Functions are not deployed or required for account and workspace onboarding.

## Get started

1. Install dependencies from the repository root:

   ```sh
   pnpm install
   ```

2. Create your local environment file:

   ```sh
   # Windows PowerShell
   Copy-Item .env.example .env.local

   # macOS/Linux
   cp .env.example .env.local
   ```

3. Fill in the Firebase Web App values in `.env.local`:

   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_FIREBASE_APPCHECK_SITE_KEY`

   `VITE_FIREBASE_MEASUREMENT_ID` is optional. Leave
   `VITE_FIREBASE_USE_EMULATORS=false` to use the configured Firebase project.
   The App Check site key is required by the current client initialization
   outside emulator mode.

4. Start the development server:

   ```sh
   pnpm run dev
   ```

   Open the local URL printed by Vite.

Never commit `.env.local`. Values prefixed with `VITE_` are included in the
browser bundle, so only Firebase web-app configuration and public App Check
site keys belong there. Do not put service-account credentials or AI provider
secrets in this file. Keep `.env.example` as a blank template.

## Available commands

```sh
pnpm run dev       # Start the Vite development server
pnpm run build     # Type-check and create the production frontend bundle
pnpm run preview   # Preview the production bundle locally
pnpm run lint      # Run ESLint
pnpm test          # Run unit tests
pnpm test:rules    # Run Firestore rules tests in the local emulator
pnpm test:e2e      # Run Auth/workspace browser tests in local emulators
```

The emulator test scripts use the `demo-opinmind` project and local emulators,
not the configured production Firebase project. They require the Firebase CLI
dependencies and a Java runtime. Playwright end-to-end tests also require its
Chromium browser:

```sh
pnpm exec playwright install chromium
```

## Current functionality

- Email/password sign-up, sign-in, sign-out, and password reset
- Protected application routes and first-workspace onboarding
- Workspace-scoped business profile read and save in Firestore
- Dashboard, OpenMind Bot, Campaigns, and Analytics interface foundations

Campaign persistence, connected-account authorization, analytics ingestion,
conversation history, and AI responses are not implemented. The Bot does not
send or save prompts. Do not treat placeholder states as connected services or
measured data.

## Firebase rules

Firestore rules are in `firestore.rules`; emulator configuration is in
`firebase.json`. Review and test rules before deploying them to a Firebase
project. App Check token acquisition and production enforcement must be
verified separately; a successful build does not verify either.

## Cloud Functions

The existing Function source is a fail-closed OpenMind placeholder and is not
deployed. No Functions deployment or billing upgrade is required to run the
current Auth/workspace onboarding flow.
