"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requestOpenMind = void 0;
const app_1 = require("firebase-admin/app");
const firestore_1 = require("firebase-admin/firestore");
const https_1 = require("firebase-functions/v2/https");
(0, app_1.initializeApp)();
const db = (0, firestore_1.getFirestore)();
const maxPromptLength = 12_000;
const allowedTaskTypes = new Set(['research', 'strategy', 'content', 'campaign', 'media', 'analytics']);
exports.requestOpenMind = (0, https_1.onCall)({ region: 'us-central1', timeoutSeconds: 60 }, async (request) => {
    if (!request.auth)
        throw new https_1.HttpsError('unauthenticated', 'Sign in to use OpenMind.');
    const payload = request.data;
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)
        || Object.keys(payload).some((key) => !['workspaceId', 'prompt', 'taskType'].includes(key))) {
        throw new https_1.HttpsError('invalid-argument', 'The request contains unsupported fields.');
    }
    const { workspaceId, prompt, taskType } = payload;
    if (typeof workspaceId !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(workspaceId)) {
        throw new https_1.HttpsError('invalid-argument', 'A valid workspace ID is required.');
    }
    if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > maxPromptLength) {
        throw new https_1.HttpsError('invalid-argument', 'Prompt must contain 1–12,000 characters.');
    }
    if (typeof taskType !== 'string' || !allowedTaskTypes.has(taskType)) {
        throw new https_1.HttpsError('invalid-argument', 'Unsupported OpenMind task type.');
    }
    const membership = await db.doc(`workspaces/${workspaceId}/members/${request.auth.uid}`).get();
    if (!membership.exists)
        throw new https_1.HttpsError('permission-denied', 'You do not have access to this workspace.');
    throw new https_1.HttpsError('failed-precondition', 'The supplied OpinMind model adapter is not configured. No AI request was sent.');
});
