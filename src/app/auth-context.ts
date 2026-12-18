import { createContext } from 'react'
import type { User } from 'firebase/auth'
import type { WorkspaceMembership, WorkspaceRecord } from '../types/common.types'
import type { OpinMindUser } from '../types/user.types'

export type AuthPhase = 'loading' | 'signed-out' | 'workspace-required' | 'ready' | 'error'

export interface AuthSessionState {
  phase: AuthPhase
  user: User | null
  profile: OpinMindUser | null
  membership: WorkspaceMembership | null
  workspace: WorkspaceRecord | null
  error: string | null
}

export interface AuthContextValue extends AuthSessionState {
  refreshProfile: (user?: User) => Promise<void>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
