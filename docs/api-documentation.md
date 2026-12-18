# OpinMind API and Integration Contracts

## Status
Firebase Web configuration and App Check client initialization are present. Auth and Firestore were exercised against local emulators; the 10-test rules suite passed. No production rules or Functions were deployed. The AI model and its API specification have not been supplied. No endpoint, credential, response payload, or successful model output is invented.

## Callable: `requestOpenMind`
- **Transport:** Firebase Functions v2 callable HTTPS.
- **Region:** `us-central1`.
- **Authentication:** Firebase Auth is mandatory.
- **App Check:** no enforcement is configured in the current callable source or Firebase Console pending successful client-token verification.
- **Timeout:** 60 seconds initial boundary.
- **Input:** `{ workspaceId: string, prompt: string, taskType: 'research' | 'strategy' | 'content' | 'campaign' | 'media' | 'analytics' }`.
- **Validation:** workspace ID is 1–128 ASCII letters/digits/underscore/hyphen; prompt is trimmed/non-empty and at most 12,000 characters; task type must be allowlisted.
- **Authorization:** the authenticated UID must have `workspaces/{workspaceId}/members/{uid}`.
- **Current result:** `failed-precondition` with an explicit message; the model adapter is unavailable and no request is sent.

Client wrapper: `src/services/api/api.client.ts`. Server boundary: `functions/src/index.ts`. This is not a deployed endpoint until Firebase Functions are deployed and access is verified.

## Authentication and profile contract
`src/services/firebase/auth.service.ts` wraps Firebase email/password registration, login, logout, password-reset email, browser-local persistence, and auth-state observation. `src/app/AuthProvider.tsx` loads the self profile and verifies its default-workspace membership before routes render. Reset confirmation is generic to avoid account enumeration. No verified-email gate is applied in this phase.

## AI provider-neutral types
`src/services/ai/ai.types.ts` defines model configuration, conversation turns, task-scoped request, response, usage metadata, stream events, provider error codes, and `AIProvider`. The adapter in `ai.client.ts` throws `NOT_CONFIGURED`; it must not be interpreted as a working model.

Before implementing the adapter, the model owner must supply: endpoint/SDK, server authentication mechanism, model identifiers, request schema, response schema, stream framing, cancellation semantics, timeout/retry guidance, provider error mapping, usage fields, rate limits, and data retention expectations. Secrets belong in Firebase Functions Secret Manager, not `VITE_*` variables.

## Initial workspace bootstrap and Firestore data contract
`createInitialWorkspace` in `src/services/firebase/firestore.service.ts` writes `users/{uid}`, `workspaces/{generatedWorkspaceId}`, and `workspaces/{generatedWorkspaceId}/members/{uid}` in one Firestore `writeBatch`. The UID and email come from the signed-in Firebase Auth user; the client supplies only a validated workspace name and generated document reference. Firestore Rules cross-check all three post-write documents with `getAfter()` and grant the fixed `owner` role. A legacy self-profile with no default workspace can link once while preserving its identity fields; after the pointer is set, further client updates are denied. A duplicate or concurrent request re-reads the existing workspace/membership before returning success. No callable Function or Admin SDK operation is used for workspace setup. Roles are `owner`, `admin`, `editor`, and `viewer`. Campaign and conversation types remain in `src/types/campaign.types.ts` and `src/features/conversations/conversation.types.ts`; campaign/message CRUD is not connected.

## Error behavior
Auth and Firestore errors are mapped to user-safe messages; no stack traces, credentials or raw provider errors are displayed. Workspace bootstrap either commits all three documents or none; if a concurrent/retried attempt finds a valid profile and membership, it returns the existing workspace. Firestore permission failures are not retried as successful writes. The AI callable is a separate, undeployed placeholder and still returns `failed-precondition`.
