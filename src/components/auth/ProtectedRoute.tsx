import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { RouteLoading } from '../layout/RouteLoading'

const privatePaths = new Set(['/', '/openmind-bot', '/campaigns', '/analytics', '/settings'])

function getSafeReturnPath(state: unknown): string {
  if (!state || typeof state !== 'object' || !('from' in state)) return '/'
  const from = state.from
  if (!from || typeof from !== 'object' || !('pathname' in from) || typeof from.pathname !== 'string') return '/'
  return privatePaths.has(from.pathname) ? from.pathname : '/'
}

function SessionError() {
  const { error, refreshProfile, signOut } = useAuth()
  return <main className="auth-page"><section className="auth-panel" aria-labelledby="session-error-title"><span className="auth-eyebrow">ACCOUNT ACCESS</span><h1 id="session-error-title">We couldn&apos;t verify your workspace.</h1><p className="auth-description">{error ?? 'Workspace access is unavailable. No private content has been shown.'}</p><div className="auth-actions"><button className="button button-primary" onClick={() => void refreshProfile()}>Try again</button><button className="button button-secondary" onClick={() => void signOut()}>Sign out</button></div></section></main>
}

export function ProtectedRoute({ children, allowWorkspaceSetup = false }: { children: ReactNode; allowWorkspaceSetup?: boolean }) {
  const { phase } = useAuth()
  const location = useLocation()
  if (phase === 'loading') return <RouteLoading />
  if (phase === 'error') return <SessionError />
  if (phase === 'signed-out') return <Navigate to="/sign-in" replace state={{ from: { pathname: location.pathname } }} />
  if (phase === 'workspace-required') return allowWorkspaceSetup ? children : <Navigate to="/workspace-setup" replace />
  if (allowWorkspaceSetup) return <Navigate to="/" replace />
  return children
}

export function PublicRoute({ children }: { children: ReactNode }) {
  const { phase } = useAuth()
  const location = useLocation()
  if (phase === 'loading') return <RouteLoading />
  if (phase === 'error') return <SessionError />
  if (phase === 'ready') return <Navigate to={getSafeReturnPath(location.state)} replace />
  if (phase === 'workspace-required') return <Navigate to="/workspace-setup" replace />
  return children
}
