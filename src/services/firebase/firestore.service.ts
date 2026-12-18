import type { DocumentData } from 'firebase/firestore'
import type { User } from 'firebase/auth'
import { getFirebaseFirestore } from './firebase.config'
import type { BusinessProfile, BusinessProfileInput, WorkspaceMembership, WorkspaceRecord } from '../../types/common.types'
import type { OpinMindUser } from '../../types/user.types'
import { normalizeWorkspaceName } from '../../utils/validators'

const businessProfileDocumentId = 'primary'

export async function readWorkspaceDocument<T extends DocumentData>(workspaceId: string, collectionName: string, documentId: string): Promise<T | null> {
  const [{ doc, getDoc }, db] = await Promise.all([import('firebase/firestore'), getFirebaseFirestore()])
  const snapshot = await getDoc(doc(db, 'workspaces', workspaceId, collectionName, documentId))
  return snapshot.exists() ? snapshot.data() as T : null
}

export async function writeWorkspaceDocument<T extends DocumentData>(workspaceId: string, collectionName: string, documentId: string, data: T): Promise<void> {
  if (data.workspaceId !== workspaceId) throw new Error('Workspace document ID mismatch.')
  const [{ doc, setDoc }, db] = await Promise.all([import('firebase/firestore'), getFirebaseFirestore()])
  await setDoc(doc(db, 'workspaces', workspaceId, collectionName, documentId), data)
}

export async function getBusinessProfile(workspaceId: string): Promise<BusinessProfile | null> {
  const profile = await readWorkspaceDocument<BusinessProfile>(workspaceId, 'businessProfiles', businessProfileDocumentId)
  if (profile && profile.workspaceId !== workspaceId) throw new Error('Business profile workspace ID mismatch.')
  return profile
}

export async function saveBusinessProfile(workspaceId: string, profile: BusinessProfileInput): Promise<void> {
  const [{ serverTimestamp }] = await Promise.all([import('firebase/firestore')])
  await writeWorkspaceDocument(workspaceId, 'businessProfiles', businessProfileDocumentId, {
    ...profile,
    workspaceId,
    updatedAt: serverTimestamp(),
  })
}

export async function getOwnUserProfile(user: Pick<User, 'uid'>): Promise<OpinMindUser | null> {
  const [{ doc, getDoc }, db] = await Promise.all([import('firebase/firestore'), getFirebaseFirestore()])
  const snapshot = await getDoc(doc(db, 'users', user.uid))
  if (!snapshot.exists()) return null
  const profile = snapshot.data() as OpinMindUser
  if (profile.id !== user.uid) throw new Error('The account profile did not match the signed-in user.')
  return profile
}

export async function getWorkspaceMembershipForUser(user: Pick<User, 'uid'>, workspaceId: string): Promise<WorkspaceMembership | null> {
  const [{ doc, getDoc }, db] = await Promise.all([import('firebase/firestore'), getFirebaseFirestore()])
  const snapshot = await getDoc(doc(db, 'workspaces', workspaceId, 'members', user.uid))
  if (!snapshot.exists()) return null
  const membership = snapshot.data() as WorkspaceMembership
  if (membership.workspaceId !== workspaceId || membership.userId !== user.uid) {
    throw new Error('Your workspace membership does not match this account. Access has been blocked.')
  }
  return membership
}

export async function getWorkspaceForUser(workspaceId: string): Promise<WorkspaceRecord | null> {
  const [{ doc, getDoc }, db] = await Promise.all([import('firebase/firestore'), getFirebaseFirestore()])
  const snapshot = await getDoc(doc(db, 'workspaces', workspaceId))
  if (!snapshot.exists()) return null
  const workspace = snapshot.data() as WorkspaceRecord
  if (workspace.workspaceId !== workspaceId) return null
  return workspace
}

async function findExistingWorkspace(user: User): Promise<string | null> {
  const profile = await getOwnUserProfile(user)
  if (!profile?.defaultWorkspaceId) return null
  const membership = await getWorkspaceMembershipForUser(user, profile.defaultWorkspaceId)
  if (!membership) return null
  const workspace = await getWorkspaceForUser(profile.defaultWorkspaceId)
  if (!workspace) {
    throw new Error('The existing workspace membership could not be verified.')
  }
  return profile.defaultWorkspaceId
}

export async function createInitialWorkspace(user: User, rawWorkspaceName: string): Promise<string> {
  const workspaceName = normalizeWorkspaceName(rawWorkspaceName)
  if (!user.email) throw new Error('A valid signed-in email is required to create a workspace.')

  const existingProfile = await getOwnUserProfile(user)
  if (existingProfile?.defaultWorkspaceId) {
    const existingWorkspaceId = await findExistingWorkspace(user)
    if (existingWorkspaceId) return existingWorkspaceId
  }

  const [{ collection, doc, serverTimestamp, writeBatch }, db] = await Promise.all([import('firebase/firestore'), getFirebaseFirestore()])
  const workspaceRef = doc(collection(db, 'workspaces'))
  const membershipRef = doc(db, 'workspaces', workspaceRef.id, 'members', user.uid)
  const userRef = doc(db, 'users', user.uid)
  const timestamp = serverTimestamp()
  const batch = writeBatch(db)

  batch.set(workspaceRef, {
    workspaceId: workspaceRef.id,
    ownerId: user.uid,
    name: workspaceName,
    createdAt: timestamp,
    updatedAt: timestamp,
  })
  batch.set(membershipRef, {
    workspaceId: workspaceRef.id,
    userId: user.uid,
    role: 'owner',
    joinedAt: timestamp,
  })
  if (existingProfile) {
    batch.update(userRef, { defaultWorkspaceId: workspaceRef.id, updatedAt: timestamp })
  } else {
    batch.set(userRef, {
      id: user.uid,
      email: user.email,
      displayName: user.displayName,
      defaultWorkspaceId: workspaceRef.id,
      createdAt: timestamp,
      updatedAt: timestamp,
    })
  }

  try {
    await batch.commit()
    return workspaceRef.id
  } catch (writeError) {
    const existing = await findExistingWorkspace(user)
    if (existing) return existing
    throw writeError
  }
}
