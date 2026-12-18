import type { User } from 'firebase/auth'
import { getFirebaseAuth } from './firebase.config'

export async function registerWithEmail(email: string, password: string): Promise<User> {
  const [auth, sdk] = await Promise.all([getFirebaseAuth(), import('firebase/auth')])
  await sdk.setPersistence(auth, sdk.browserLocalPersistence)
  const result = await sdk.createUserWithEmailAndPassword(auth, email.trim(), password)
  return result.user
}

export async function loginWithEmail(email: string, password: string): Promise<User> {
  const [auth, sdk] = await Promise.all([getFirebaseAuth(), import('firebase/auth')])
  await sdk.setPersistence(auth, sdk.browserLocalPersistence)
  const result = await sdk.signInWithEmailAndPassword(auth, email.trim(), password)
  return result.user
}

export async function logout(): Promise<void> {
  const [auth, sdk] = await Promise.all([getFirebaseAuth(), import('firebase/auth')])
  await sdk.signOut(auth)
}

export async function requestPasswordReset(email: string): Promise<void> {
  const [auth, sdk] = await Promise.all([getFirebaseAuth(), import('firebase/auth')])
  try {
    await sdk.sendPasswordResetEmail(auth, email.trim())
  } catch (error) {
    if (getFirebaseErrorCode(error) === 'auth/user-not-found') return
    throw error
  }
}

export function observeAuth(callback: (user: User | null) => void, onError: (error: unknown) => void = () => undefined): () => void {
  let unsubscribe: (() => void) | undefined
  let active = true
  void Promise.all([getFirebaseAuth(), import('firebase/auth')]).then(([auth, sdk]) => {
    if (active) unsubscribe = sdk.onAuthStateChanged(auth, callback)
  }).catch((error: unknown) => {
    if (active) onError(error)
  })
  return () => {
    active = false
    unsubscribe?.()
  }
}

function getFirebaseErrorCode(error: unknown): string {
  return error && typeof error === 'object' && 'code' in error && typeof error.code === 'string' ? error.code : ''
}

export function getAuthErrorMessage(error: unknown): string {
  const code = getFirebaseErrorCode(error)
  const messages: Record<string, string> = {
    'auth/email-already-in-use': 'An account already exists for this email. Try signing in instead.',
    'auth/invalid-email': 'Enter a valid email address.',
    'auth/invalid-credential': 'Email or password is incorrect.',
    'auth/user-not-found': 'Email or password is incorrect.',
    'auth/user-disabled': 'This account is disabled. Contact your workspace administrator.',
    'auth/weak-password': 'Choose a stronger password with at least 8 characters.',
    'auth/too-many-requests': 'Too many attempts. Wait a little and try again.',
    'auth/network-request-failed': 'A network error interrupted the request. Check your connection and retry.',
    'functions/unauthenticated': 'Your sign-in expired. Sign in and try again.',
    'functions/permission-denied': 'This account does not have access to that workspace.',
    'permission-denied': 'This account does not have access to that workspace.',
    'functions/invalid-argument': 'Check the submitted information and try again.',
    'functions/failed-precondition': 'This operation is not available until its integration is configured.',
    'functions/unavailable': 'This service is temporarily unavailable. Try again shortly.',
  }
  if (messages[code]) return messages[code]
  if (error instanceof Error && error.message.startsWith('Firebase is not configured.')) return error.message
  if (error instanceof Error && error.message.includes('VITE_FIREBASE_APPCHECK_SITE_KEY')) return 'Firebase App Check client setup is incomplete. Add the public web site key and try again.'
  if (error instanceof Error && error.message.startsWith('Workspace name')) return error.message
  if (error instanceof Error && error.message.startsWith('Your workspace membership')) return error.message
  if (error instanceof Error && error.message.startsWith('The existing workspace')) return error.message
  return 'We could not complete that request. Please try again.'
}
