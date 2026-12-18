import type { FirestoreTimestamp } from './common.types'

export interface OpinMindUser {
  id: string
  email: string | null
  displayName: string | null
  defaultWorkspaceId: string | null
  createdAt: FirestoreTimestamp
  updatedAt: FirestoreTimestamp
}
