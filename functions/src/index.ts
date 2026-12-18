import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { HttpsError, onCall } from 'firebase-functions/v2/https'

initializeApp()
const db = getFirestore()
const maxPromptLength = 12_000
const allowedTaskTypes = new Set(['research', 'strategy', 'content', 'campaign', 'media', 'analytics'])

export const requestOpenMind = onCall({ region: 'us-central1', timeoutSeconds: 60 }, async (request) => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Sign in to use OpenMind.')
  const payload = request.data as Record<string, unknown>
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)
    || Object.keys(payload).some((key) => !['workspaceId', 'prompt', 'taskType'].includes(key))) {
    throw new HttpsError('invalid-argument', 'The request contains unsupported fields.')
  }
  const { workspaceId, prompt, taskType } = payload
  if (typeof workspaceId !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(workspaceId)) {
    throw new HttpsError('invalid-argument', 'A valid workspace ID is required.')
  }
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > maxPromptLength) {
    throw new HttpsError('invalid-argument', 'Prompt must contain 1–12,000 characters.')
  }
  if (typeof taskType !== 'string' || !allowedTaskTypes.has(taskType)) {
    throw new HttpsError('invalid-argument', 'Unsupported OpenMind task type.')
  }
  const membership = await db.doc(`workspaces/${workspaceId}/members/${request.auth.uid}`).get()
  if (!membership.exists) throw new HttpsError('permission-denied', 'You do not have access to this workspace.')

  throw new HttpsError('failed-precondition', 'The supplied OpinMind model adapter is not configured. No AI request was sent.')
})
