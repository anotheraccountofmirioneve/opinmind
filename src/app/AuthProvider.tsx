import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { User } from 'firebase/auth'
import { getAuthErrorMessage, logout, observeAuth } from '../services/firebase/auth.service'
import { getOwnUserProfile, getWorkspaceForUser, getWorkspaceMembershipForUser } from '../services/firebase/firestore.service'
import { getFirebaseAuth } from '../services/firebase/firebase.config'
import type { WorkspaceRole } from '../types/common.types'
import { AuthContext, type AuthContextValue, type AuthSessionState } from './auth-context'

const validRoles = new Set<WorkspaceRole>(['owner', 'admin', 'editor', 'viewer'])
const initialSession: AuthSessionState = {
  phase: 'loading',
  user: null,
  profile: null,
  membership: null,
  workspace: null,
  error: null,
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSessionState>(initialSession)

  const loadSession = useCallback(async (user: User) => {
    setSession({ ...initialSession, phase: 'loading', user })
    try {
      const profile = await getOwnUserProfile(user)
      if (!profile?.defaultWorkspaceId) {
        setSession({ ...initialSession, phase: 'workspace-required', user, profile })
        return
      }

      const membership = await getWorkspaceMembershipForUser(user, profile.defaultWorkspaceId)
      if (!membership) {
        setSession({ ...initialSession, phase: 'workspace-required', user, profile })
        return
      }
      const workspace = await getWorkspaceForUser(profile.defaultWorkspaceId)
      if (!workspace || !validRoles.has(membership.role)) {
        throw new Error('Your workspace membership could not be verified. Access has been blocked.')
      }
      if (membership.workspaceId !== profile.defaultWorkspaceId || membership.userId !== user.uid || (membership.role === 'owner' && workspace.ownerId !== user.uid)) {
        throw new Error('Your workspace membership does not match this account. Access has been blocked.')
      }
      setSession({ phase: 'ready', user, profile, membership, workspace, error: null })
    } catch (error) {
      setSession({ ...initialSession, phase: 'error', user, error: getAuthErrorMessage(error) })
    }
  }, [])

  const refreshProfile = useCallback(async (user?: User) => {
    try {
      const currentUser = user ?? session.user ?? (await getFirebaseAuth()).currentUser
      if (currentUser) await loadSession(currentUser)
      else setSession({ ...initialSession, phase: 'signed-out' })
    } catch (error) {
      setSession({ ...initialSession, phase: 'error', user: user ?? session.user, error: getAuthErrorMessage(error) })
    }
  }, [loadSession, session.user])

  const signOut = useCallback(async () => {
    await logout()
  }, [])

  useEffect(() => observeAuth((user) => {
    if (!user) {
      setSession({ ...initialSession, phase: 'signed-out' })
      return
    }
    void loadSession(user)
  }, (error) => {
    setSession({ ...initialSession, phase: 'error', error: getAuthErrorMessage(error) })
  }), [loadSession])

  const value = useMemo<AuthContextValue>(() => ({ ...session, refreshProfile, signOut }), [session, refreshProfile, signOut])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
