# OpinMind Development Guidelines

## Local setup
1. Install Node.js 20+ and pnpm.
2. Run `pnpm install` at the repository root.
3. Copy `.env.example` to `.env.local` and add Firebase Web SDK configuration from the Firebase Console. Do not commit `.env.local`.
4. Run `pnpm run dev` and open the Vite local URL.

Set the required Firebase Web configuration and App Check site key in `.env.local`; the Analytics measurement ID is optional. Auth/Firestore client setup is wired; ten emulator rule tests and a manual browser Auth/workspace journey pass with a local Java 25 runtime. The automated Playwright runner requires its Chromium binary, which is not installed here. Vite `VITE_*` values are public browser configuration; never place service-account keys, Admin credentials, or model API secrets there.

## Commands
- `pnpm run dev`: Vite development server.
- `pnpm run build`: strict TypeScript project build and Vite production bundle.
- `pnpm test`: Vitest unit tests.
- `pnpm test:rules`: Firestore Rules tests on the `demo-opinmind` emulator project.
- `pnpm test:e2e`: Playwright Auth/workspace flow on Auth and Firestore emulators; requires `pnpm exec playwright install chromium` once.
- `pnpm run preview`: serve the built frontend locally.
- Firebase emulator tests require Java 25 with the current Firebase CLI. The test Vite mode uses a demo Firebase project ID and connects Auth/Firestore to localhost emulators only. No Functions or Storage emulator is started for this phase.

## Code conventions
Use strict TypeScript and keep UI, domain behavior, transport contracts, and privileged effects separate. Keep page modules focused. Use workspace-scoped document paths, derive user identity server-side, and validate untrusted values at runtime. Use semantic controls and labels, keyboard-visible focus, responsive layouts, and reduced-motion-aware animation if motion is introduced. Keep marketing analytics based on verified source records only.

## Security review checklist
- Server-authorize every protected read and mutation for resource, workspace, and role.
- Treat Firestore/Storage rules as a required boundary, not a convenience.
- Test a valid member flow and a cross-workspace denial in Firebase emulators.
- Keep Admin credentials and AI secrets server-side.
- Keep Firestore Rules authoritative. Verify App Check token flow first and enable enforcement only after verification and explicit approval; enforce upload size/content restrictions if Storage is provisioned.
- Avoid returning raw errors or logging private prompts and personal data.
- Confirm retries and external effects are idempotent before enabling background jobs.

## Testing and review
Add pure unit tests for parsing/validation, emulator-backed Firestore rule tests, and browser E2E for Auth/workspace flows. Cloud Functions tests are out of scope for Phase 1 because no Function is deployed or used for workspace setup. Run build and tests before review. The auth/workspace flow is not production-verified until emulator suites pass; in this sandbox they cannot start because Java is absent. Do not claim live deployment or data writes without evidence.

## Firebase Functions
The existing OpenMind callable is a fail-closed placeholder and is not deployed. Phase 1 workspace bootstrap uses a client Firestore batch authorized by `getAfter()` Rules, so no Function deployment, Admin credential, or billing upgrade is needed. If future privileged work uses Admin SDK, keep it in `functions/`, derive identity from the verified Auth token, and test before deployment.
