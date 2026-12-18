import { useEffect, useState, type ReactNode } from 'react'
import { AuthProvider } from './AuthProvider'
import { getAuthErrorMessage } from '../services/firebase/auth.service'
import { initializeFirebase, initializeFirebaseAppCheck, isUsingFirebaseEmulators } from '../services/firebase/firebase.config'

export function AppProviders({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    setReady(false)
    setError('')
    void (async () => {
      try {
        const app = await initializeFirebase()
        if (!app) throw new Error('Firebase is not configured. Add the required VITE_FIREBASE_* values.')
        if (!isUsingFirebaseEmulators) await initializeFirebaseAppCheck()
        if (active) setReady(true)
      } catch (cause) {
        if (active) setError(getAuthErrorMessage(cause))
      }
    })()
    return () => { active = false }
  }, [attempt])

  if (error) return <main className="auth-page"><section className="auth-panel" role="alert"><span className="auth-eyebrow">FIREBASE CONNECTION</span><h1>Secure setup needs attention.</h1><p className="auth-description">{error}</p><button className="button button-primary" onClick={() => setAttempt(value => value + 1)}>Retry connection</button></section></main>
  if (!ready) return <main className="route-loading" role="status">Preparing secure Firebase session…</main>
  return <AuthProvider>{children}</AuthProvider>
}
