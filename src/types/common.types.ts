import type { Timestamp } from 'firebase/firestore'

export type ISODateString = string
export type FirestoreTimestamp = Timestamp
export type WorkspaceRole = 'owner' | 'admin' | 'editor' | 'viewer'
export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error'

export interface WorkspaceMembership {
  workspaceId: string
  userId: string
  role: WorkspaceRole
  joinedAt: FirestoreTimestamp
}

export interface WorkspaceRecord {
  workspaceId: string
  ownerId: string
  name: string
  createdAt: FirestoreTimestamp
  updatedAt: FirestoreTimestamp
}

export interface BusinessProfileInput {
  name: string
  industry: string
  description: string
  website: string
  location: string
  targetAudience: string
  primaryBusinessGoals: string
}

export interface BusinessProfile extends BusinessProfileInput {
  workspaceId: string
  updatedAt: FirestoreTimestamp
}
