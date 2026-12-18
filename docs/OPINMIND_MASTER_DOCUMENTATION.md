# OpinMind — Master Engineering Documentation

**Owner:** Sinioo  
**Product:** OpinMind  
**Status:** Firebase Web configuration and App Check client initialization are wired. Phase 1 adds email/password Auth UI, protected routes, profile loading, and a Firestore-rule-validated atomic workspace bootstrap. The Firestore Rules suite passed 10 tests against the Auth/Firestore emulators using a temporary JDK; the Playwright runner was not executable because its Chromium binary is absent; Storage is unavailable on the current Spark plan, Cloud Functions are not deployed, and the supplied AI model remains unconfigured.

## 1. Introduction and product vision
OpinMind is a marketing intelligence workspace for businesses, founders, marketers, and agencies. Its intended workflow connects market research, strategy, content, creative production, campaigns, and analytics around an AI workspace called OpenMind Bot. This repository establishes the client application, security boundaries, data contracts, and provider seams; it does not include or imitate the separately supplied AI model.

## 2. Objectives and target users
The initial objectives are a maintainable React/Vite client, five navigable product areas, typed integration boundaries, Firebase rule foundations, and a technical handover. The intended users are small and medium-sized businesses, startups, entrepreneurs, marketing professionals, and agencies. No organization-specific facts, measured analytics, or model outputs are seeded as production data.

## 3. Functionality and delivery status
| Capability | Current status | Notes |
| --- | --- | --- |
| Dashboard, navigation, responsive layout | UI foundation | Metrics remain empty until verified sources are connected. |
| OpenMind Bot | UI and typed adapter boundary | Send explicitly fails closed; model adapter and streaming protocol are not supplied. |
| Campaigns | UI foundation | Firestore persistence and create/edit workflow remain to be connected. |
| Analytics | UI foundation | No fabricated traffic, conversion, or insight values. |
| Settings | UI foundation | Business profile form is present; persistence is not connected. |
| Firebase client configuration | Web configuration is present; the SDK app initializes at startup | Service authorization and remote access are not verified. |
| Firebase Authentication | Email/password screens, persistent auth state and route guards | Emulator/E2E verification is tracked in `tests/`; email verification gating is not enabled. |
| Firestore rules | Atomic first-workspace bootstrap and workspace role rules | Emulator tests are added; rules remain local until explicitly deployed. Storage is not provisioned or used. |
| Cloud Functions | Existing OpenMind callable placeholder only | Not deployed. Workspace bootstrap is a client Firestore batch secured by `getAfter()` rules; no Functions deployment or billing is required for Phase 1. |
| Connected accounts | Status/types and UI | Provider OAuth/API integrations are not included. |

## 4. Approved technology stack
React 19, TypeScript strict mode, Vite 6, React Router 7, CSS custom properties, Lucide React, Firebase Web SDK, Firebase Admin SDK and Cloud Functions v2. Vitest is configured for unit tests. npm is used by Firebase Functions; pnpm manages the root application. Firebase is not available as a managed one-click integration in this v0 workspace. The Firebase Web configuration is now set in the project; provisioning or verifying Firebase services and deploying Functions/security rules are not completed here.

## 5. System architecture
The browser application lives under `src/`; React Router maps the five main sections inside `AppLayout`. Feature and provider contracts remain separate from UI. Firebase client services use the Web SDK and public `VITE_FIREBASE_*` configuration. Privileged server operations belong in `functions/`, use the Admin SDK, and must check identity and workspace membership. Security rules independently enforce Firestore and Storage authorization. The model provider boundary is intentionally inert until the supplied model specification is available.

## 6. Frontend architecture
- `src/app/`: bootstrap, route table, provider initialization, and product config.
- `src/components/layout/`: shared shell, navigation, and page header.
- `src/components/ui/`, `charts/`: reusable component/chart homes; add implementations when needed.
- `src/pages/`: dashboard, OpenMind Bot, campaigns, analytics, settings and their local UI.
- `src/features/`: domain-specific workflows and contracts, independent of page layout.
- `src/hooks/`: shared React state hooks as integrations are wired.
- `src/types/`: shared domain types.
- `src/utils/`: pure validation and formatting helpers.
- `src/styles/`: design tokens and global component styling.
- `src/assets/`: local images, icons, illustrations, logos and fonts.

`src/app/main.tsx` is the Vite/React entry point. `src/app/routes.tsx` defines client routes. UI pages are intentionally not a substitute for backend persistence.

## 7. Backend and Firebase architecture
`firebase.json` contains Firestore/Storage rules and emulator configuration plus the pre-existing Functions source. This phase uses Auth and Firestore Web SDK only for account/workspace setup; no Functions, Storage or production rules are deployed. The existing `requestOpenMind` callable remains an undeployed, fail-closed placeholder. Future privileged operations must use Firebase-managed identity/Secret Manager, validate Auth and workspace membership, and never ship service-account or provider credentials to Vite.

### Authentication
`src/services/firebase/auth.service.ts` provides email/password registration, login, logout, password-reset email and browser-local persistence. `src/app/AuthProvider.tsx` observes session state, loads the self profile and verifies the default workspace membership before protected routes render. Sign-up is followed by a workspace setup screen. Password reset displays a non-enumerating confirmation. Auth and Firestore emulator flows were manually verified; the automated Playwright suite is configured but could not launch because the Playwright Chromium binary is absent. No email-verification gate is enabled in this phase.

### Firestore collections and tenancy
The initial client bootstrap creates `users/{uid}`, `workspaces/{workspaceId}`, and `workspaces/{workspaceId}/members/{uid}` in one Firestore `writeBatch`. The UID comes from `FirebaseAuth.currentUser.uid`; a generated workspace ID is linked across all three documents. Subsequent business subcollections include `businessProfiles`, `conversations`, `messages`, `campaigns`, `campaignAssets`, `generatedReports`, `connectedAccounts`, and `activityLogs`. Store `workspaceId` on business documents and use membership as the tenancy boundary. User profiles are self-readable; the initial profile is created in the atomic batch, and a legacy profile with no default workspace may link once in a validated batch. The default workspace pointer cannot be changed after it is set. Indexes remain empty until actual query patterns are introduced.

### Firestore rules
Rules in `firestore.rules` require authentication and membership. A first-workspace batch is allowed only when `getAfter()` proves the self-profile, workspace owner and owner membership are mutually consistent; separate workspace/profile/member writes are denied. Later membership mutation is denied from clients. Workspace-scoped reads and role-limited business writes retain a catch-all deny. Emulator tests are authored for positive bootstrap, incomplete/forged batches, duplicate workspace creation and cross-workspace access, but could not be executed here because Java is absent. Rules are not deployed to the Firebase project in this phase.

### Storage
Use `workspaces/{workspaceId}/...`, store metadata and storage paths in Firestore, and limit writes by workspace membership, role, file size, and content type in `storage.rules`. Review content-type spoofing, upload ownership, object deletion behavior, and per-file use cases before production. Current maximum upload size is 20 MiB.

### Cloud Functions
Phase 1 does not use or deploy Cloud Functions for authentication or workspace setup. The pre-existing `requestOpenMind` source uses Admin SDK, Auth and membership checks, then fails closed because no model adapter is installed; it is not deployed and App Check enforcement is not enabled. No Functions billing is required for this phase.

## 8. AI provider abstraction
`src/services/ai/ai.types.ts` defines requests, model identity, conversation turns, response, usage metadata, streaming events, errors, and a provider interface. `ai.client.ts` remains an explicit nonfunctional adapter boundary. Do not put provider secrets in Vite environment variables. When the model contract is supplied, privileged model requests belong in a server-side adapter; Functions are not deployed or required in this phase. The model ID, endpoint, authentication protocol, response format, stream semantics, timeouts, retries, cancellation, usage accounting, and retention policy must be specified by the model developer before integration.

## 9. OpenMind Bot and conversations
The UI includes the composer, task suggestions, empty conversation rail, status indicator, and a clear not-configured response. It does not send or persist user content. Conversation records and messages are separately typed. When implemented, create conversations under a workspace only after server/rules authorization; store role, timestamps, task type, and status. Render structured research, strategy, content, campaign, media, analytics, and recommendation outputs with typed renderers rather than trusting arbitrary HTML.

## 10. Feature workflows
- **Research:** contract only; requires source selection, citations/provenance, job status, and supplied-model wiring.
- **Strategy:** contract only; requires business context, approval flow, and structured output schema.
- **Content:** not implemented beyond product navigation; needs brand constraints, editing, and safe persistence.
- **Media:** types/storage path are foundational; generation provider and asynchronous job orchestration are not supplied.
- **Campaigns:** UI only. Define campaign lifecycle, validation, assets and audit log before enabling persistence.
- **Analytics:** display only verified connector data with source/fetched timestamps; label model interpretation separately from observed metrics.
- **Connected accounts:** no provider OAuth implementation. Use provider-approved authorization and store tokens server-side, never in browser-readable documents.
- **Approvals/publishing:** type/folder boundaries only; no external publishing or scheduling occurs.

## 11. Workspace permissions
Membership documents use roles `owner`, `admin`, `editor`, `viewer`. The first `owner` membership is created only in the atomic profile/workspace/member batch; client membership mutation is denied. Members can read their workspace and editors/admins/owners retain the existing business-write permissions. Workspace deletion is denied until an atomic account/workspace offboarding flow is designed. Invitations and role changes are future work.

## 12. Security architecture
No Admin credentials or AI keys are shipped to the client. Client Firebase config values identify a project and are not privileged authorization. Firestore and Storage rules are the authoritative client-access boundary. App Check is initialized in the Web client with the configured reCAPTCHA Enterprise site key. Enforcement remains disabled in Firebase Console until the client integration is verified. The existing OpenMind callable source does not request App Check enforcement and is not deployed in this phase. Validate all client input server-side, constrain uploads, avoid logging private prompts/secrets, restrict CORS where applicable, use least-privilege runtime identities, and test unauthorized and authorized flows in emulators. Do not deploy these rules without emulator review.

## 13. Errors, logging, and monitoring
UI integration errors state that an operation did not happen. Functions should translate internal errors into stable callable error codes while keeping stack traces and provider details server-side. Add structured logs with request/workspace IDs only where they do not expose sensitive content. Configure Firebase Crashlytics/monitoring and retention policies as a future task; no monitoring integration is presently configured.

## 14. Environment variables
Copy `.env.example` to `.env.local` for local development. Required browser configuration: `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, and `VITE_FIREBASE_APPCHECK_SITE_KEY`; `VITE_FIREBASE_MEASUREMENT_ID` is optional and Firebase Analytics is not initialized. `VITE_FIREBASE_USE_EMULATORS=true` is reserved for local emulator runs. Vite exposes every `VITE_*` value to the browser; only non-secret project configuration belongs there. AI credentials and Admin credentials must be configured only in Firebase Functions Secret Manager/runtime environment. Never commit `.env.local` or service-account files.

## 15. Installation and development
- Root app: `pnpm install`, `pnpm run dev`.
- Typecheck/production bundle: `pnpm run build`.
- Unit tests: `pnpm test`.
- Functions: from `functions/`, `npm install`, then `npm run build`.
- `pnpm test:rules`: runs Firestore Rules tests under `firebase emulators:exec --project demo-opinmind --only firestore`.
- `pnpm test:e2e`: runs Playwright Auth/workspace journeys under `firebase emulators:exec --project demo-opinmind --only auth,firestore`.
- These scripts use emulator-only project IDs and the Vite `test` mode; they do not connect to or write to the production Firebase project. Cloud Functions, Storage and billing are not needed.

## 16. Testing
Vitest unit tests cover pure validators. `tests/integration/firestore.rules.test.ts` covers atomic bootstrap, forged/partial writes, one-workspace enforcement, profile linking, and member roles; `tests/e2e/auth-workspace.spec.ts` covers Auth, routes, persistence, logout, and reset against emulators. The Firestore Rules suite passed 10 tests against the emulator; the Auth/workspace flow was manually exercised with the browser against Auth/Firestore emulators. The automated Playwright runner could not start because its Chromium binary is not installed. Storage emulator tests are out of scope because Storage is not provisioned. Do not treat a successful build as proof of a production deployment.

## 17. Build, deployment, and operational readiness
`pnpm run build` creates a Vite static bundle in `dist/`. Deploy static assets to an approved static host and configure SPA fallback to `index.html`. Firebase Functions and rules deploy independently with Firebase tooling. Before production: run the Auth/Firestore emulator suites in an environment with Java, confirm the App Check token flow on registered domains, enable enforcement only after verification and approval, then deploy reviewed Firestore rules. No App Check enforcement or Firebase Console setting was changed in this phase. Configure static-host SPA fallback. Storage remains unavailable on the current Spark plan, Functions are not deployed, and the supplied model must be integrated separately. No production deploy or billing change is part of this phase. No deployment has been performed.

## 18. API and data contracts
The client wrapper targets the existing `requestOpenMind` placeholder with `{ workspaceId, prompt, taskType }`. Its source validates Firebase Auth, bounds, task type and workspace membership, then returns `failed-precondition` while the model is unavailable. App Check enforcement is not configured in that source or in Firebase Console, and the callable is not deployed. No AI response schema is fabricated. Full contracts are in `docs/api-documentation.md`.

## 19. Folder structure and file responsibilities
- `public/`: static brand assets and `index.html` favicon.
- `src/app/`: app entry, routes, provider bootstrap, product navigation configuration.
- `src/components/`: shared layout and reusable UI.
- `src/pages/`: five primary section experiences.
- `src/features/`: domain workflows and contracts.
- `src/services/`: Firebase, AI, API, and external integration boundaries.
- `src/hooks/`: future shared client hooks.
- `src/types/`: shared user, campaign, analytics, and workspace contracts.
- `src/utils/`: pure validation/formatting.
- `src/styles/`: design tokens and CSS.
- `functions/src/`: trusted server operations and model adapter integration point.
- `tests/`: unit, integration, and end-to-end test homes.
- `docs/`: engineering and handover documentation.
- `firestore.rules`, `storage.rules`, `firebase.json`: Firebase infrastructure configuration.

## 20. Known limitations and outstanding tasks
1. Run Auth/Firestore emulator and browser tests in a Java-enabled environment; confirm the Firebase App Check token initializes on the registered domains.
2. Review the `getAfter()` rules and the self-profile/bootstrap schema; deploy Firestore rules only after emulator tests pass and the production project is explicitly approved.
3. Keep App Check enforcement disabled until token flow is verified; defer Storage, Functions, billing, and model deployment.
4. Implement persistent conversation and campaign CRUD with server-derived owner IDs and validation.
5. Receive the separately supplied AI model docs; implement its adapter, streaming, usage, retries, and server-held secrets.
6. Implement verified connector integrations, analytics ingestion, and provenance tracking.
7. Implement Storage upload workflow, malware/content checks, metadata, and deletion policy.
8. Add structured output renderers and media/research/strategy background jobs.
9. Add CI lint/build/test gates and expand emulator/E2E coverage for remaining data features.
10. Conduct a security review and document operational deployment/monitoring.

## 21. Roadmap and developer handover
Start by running the new Auth/Firestore emulator suites and reviewing the first-workspace batch rules. Keep Storage/Functions undeployed and App Check enforcement disabled until the Web SDK token flow is verified. Ask the model developer for a written transport/auth/request/response/stream/usage/error contract before touching the adapter. Keep data scoped by workspace, do not hardcode mock responses or metrics, and update this document whenever implementation status changes. Use feature branches and review rule changes as application code.
