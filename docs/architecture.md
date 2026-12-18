# OpinMind Architecture

## Runtime overview
OpinMind is a React + TypeScript single-page application built with Vite and React Router. The Vite entry mounts `src/app/App.tsx`, which delegates routing to `src/app/routes.tsx`. Shared navigation lives in `src/components/layout/`; each primary product section lives in its own `src/pages/` directory.

```text
Browser
  ├─ React pages and typed features (src/)
  ├─ Firebase Auth Web SDK (email/password; browser-local persistence)
  ├─ Firestore Web SDK + Security Rules
  │    └─ atomic initial workspace batch validated with getAfter()
  └─ Firebase App Check Web SDK (reCAPTCHA Enterprise; enforcement remains off until verified)

Firebase Functions source: existing OpenMind placeholder only; not deployed or used for Phase 1.
Firebase Storage: not provisioned on the current plan; no upload code is used.
```

## Trust boundaries
Browser input is untrusted. Firestore Rules validate a single initial batch that links the authenticated UID’s profile, generated workspace document, and owner membership with getAfter(); separate writes are denied. Authenticated workspace operations remain constrained by membership and role rules. App Check is initialized in the client, but enforcement is intentionally not enabled until it is tested. UI route protection complements, but never replaces, Firestore Rules.

## Data tenancy
Each workspace has a membership subcollection: `workspaces/{workspaceId}/members/{uid}`. Business documents live below their workspace and include a matching `workspaceId`. User identity and role are derived from authenticated server context and membership records, not client-provided ownership fields. Collections are listed in the master handover document.

## Client modules
- `app/`: bootstrap, route declarations, initialization.
- `components/layout/`: shell, navigation, and header.
- `pages/`: product section views.
- `features/`: domain services and types.
- `services/firebase/`: Firebase initialization and auth/data access boundaries.
- `services/ai/`: provider-neutral request/response contracts and intentionally unconfigured adapter.
- `types/`, `utils/`, `hooks/`: shared contracts and reusable logic.

## Server modules
`functions/src/index.ts` contains only the existing fail-closed OpenMind callable placeholder and is not deployed. Phase 1 Auth/workspace setup does not call Functions or require Admin SDK: the client writes the initial profile/workspace/owner-membership batch, and Firestore Rules validate the complete post-write state. Research, strategy, content, media generation and long-running tasks remain future work.

## Availability and implementation status
Dashboard, Bot, Campaigns, Analytics, and Settings remain interface foundations. Email/password Auth forms, persistent session state, protected routes, profile loading, and first-workspace onboarding are implemented. Ten Firestore Rules tests passed against the `demo-opinmind` emulator, and the Auth/workspace journey was manually verified with the browser against Auth/Firestore emulators. The Playwright runner is configured but its Chromium binary is unavailable in this sandbox. No production records were written. Campaign/profile persistence beyond bootstrap, provider integrations, analytics ingestion, Storage, and AI generation remain unavailable.

## Deployment boundaries
`pnpm run build` bundles only the Vite static frontend. No Firebase Functions or Storage deployment is part of this phase. Ten Firestore Rules emulator tests passed using a temporary Java 25 runtime; the Playwright runner is configured but could not launch because its Chromium binary is absent. Production rollout requires a static host with SPA fallback, Auth authorized domains, reviewed/deployed Firestore Rules, and App Check enforcement only after client-token verification.
