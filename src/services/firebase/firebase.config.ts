import type { FirebaseApp } from 'firebase/app'
import type { Auth } from 'firebase/auth'
import type { Firestore } from 'firebase/firestore'
import type { FirebaseStorage } from 'firebase/storage'
import type { AppCheck } from 'firebase/app-check'
import type { FirebaseOptions } from 'firebase/app'

const isEmulatorTestMode = import.meta.env.MODE === 'test'
const appConfig = isEmulatorTestMode ? {
  apiKey: 'demo-api-key',
  authDomain: 'demo-opinmind.firebaseapp.com',
  projectId: 'demo-opinmind',
  storageBucket: 'demo-opinmind.appspot.com',
  messagingSenderId: '123456789',
  appId: '1:123456789:web:emulator',
} : {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || undefined,
}

const appCheckSiteKey = import.meta.env.VITE_FIREBASE_APPCHECK_SITE_KEY

export function getMissingFirebaseConfig(config: Pick<FirebaseOptions, 'apiKey' | 'authDomain' | 'projectId' | 'storageBucket' | 'messagingSenderId' | 'appId'>): string[] {
  const requiredValues = [
    ['VITE_FIREBASE_API_KEY', config.apiKey],
    ['VITE_FIREBASE_AUTH_DOMAIN', config.authDomain],
    ['VITE_FIREBASE_PROJECT_ID', config.projectId],
    ['VITE_FIREBASE_STORAGE_BUCKET', config.storageBucket],
    ['VITE_FIREBASE_MESSAGING_SENDER_ID', config.messagingSenderId],
    ['VITE_FIREBASE_APP_ID', config.appId],
  ] as const
  return requiredValues
    .filter(([, value]) => typeof value !== 'string' || value.trim().length === 0)
    .map(([name]) => name)
}

const missingFirebaseConfig = getMissingFirebaseConfig(appConfig)
export const isFirebaseConfigured = isEmulatorTestMode || missingFirebaseConfig.length === 0
export const isFirebaseAppCheckConfigured = Boolean(appCheckSiteKey)
export const isUsingFirebaseEmulators = isEmulatorTestMode || (import.meta.env.DEV && import.meta.env.VITE_FIREBASE_USE_EMULATORS === 'true')

let app: FirebaseApp | undefined
let appPromise: Promise<FirebaseApp | undefined> | undefined
let appCheck: AppCheck | undefined
let appCheckPromise: Promise<AppCheck | undefined> | undefined

type EmulatorRegistry = typeof globalThis & { __opinMindFirebaseEmulators?: Set<string> }
type AppCheckRegistry = typeof globalThis & { __opinMindAppCheck?: AppCheck }

function connectEmulatorOnce(service: string, connect: () => void): void {
  const runtime = globalThis as EmulatorRegistry
  runtime.__opinMindFirebaseEmulators ??= new Set<string>()
  if (runtime.__opinMindFirebaseEmulators.has(service)) return
  connect()
  runtime.__opinMindFirebaseEmulators.add(service)
}

export function initializeFirebase(): Promise<FirebaseApp | undefined> {
  if (!isFirebaseConfigured) return Promise.resolve(undefined)
  appPromise ??= import('firebase/app').then(({ getApp, getApps, initializeApp }) => {
    app = getApps().length ? getApp() : initializeApp(appConfig)
    return app
  }).catch((error: unknown) => {
    appPromise = undefined
    throw error
  })
  return appPromise
}

export async function getFirebaseApp(): Promise<FirebaseApp> {
  const instance = await initializeFirebase()
  if (!instance) throw new Error(`Firebase is not configured. Set these required values: ${missingFirebaseConfig.join(', ')}.`)
  return instance
}

export async function initializeFirebaseAppCheck(): Promise<AppCheck | undefined> {
  if (isUsingFirebaseEmulators) return undefined
  if (!appCheckSiteKey) throw new Error('App Check web site key is not configured. Add VITE_FIREBASE_APPCHECK_SITE_KEY.')
  if (appCheck) return appCheck
  appCheckPromise ??= Promise.all([getFirebaseApp(), import('firebase/app-check')]).then(([instance, sdk]) => {
    const runtime = globalThis as AppCheckRegistry
    appCheck = runtime.__opinMindAppCheck ?? sdk.initializeAppCheck(instance, {
      provider: new sdk.ReCaptchaEnterpriseProvider(appCheckSiteKey),
      isTokenAutoRefreshEnabled: true,
    })
    runtime.__opinMindAppCheck = appCheck
    return appCheck
  }).catch((error: unknown) => {
    appCheckPromise = undefined
    appCheck = undefined
    throw error
  })
  return appCheckPromise
}

export async function getFirebaseAuth(): Promise<Auth> {
  const [{ getAuth, connectAuthEmulator }, instance] = await Promise.all([import('firebase/auth'), getFirebaseApp()])
  const auth = getAuth(instance)
  if (isUsingFirebaseEmulators) connectEmulatorOnce('auth', () => connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }))
  return auth
}

export async function getFirebaseFirestore(): Promise<Firestore> {
  const [{ getFirestore, connectFirestoreEmulator }, instance] = await Promise.all([import('firebase/firestore'), getFirebaseApp()])
  const db = getFirestore(instance)
  if (isUsingFirebaseEmulators) connectEmulatorOnce('firestore', () => connectFirestoreEmulator(db, '127.0.0.1', 8080))
  return db
}

export async function getFirebaseStorage(): Promise<FirebaseStorage> {
  const [{ getStorage, connectStorageEmulator }, instance] = await Promise.all([import('firebase/storage'), getFirebaseApp()])
  const storage = getStorage(instance)
  if (isUsingFirebaseEmulators) connectEmulatorOnce('storage', () => connectStorageEmulator(storage, '127.0.0.1', 9199))
  return storage
}
