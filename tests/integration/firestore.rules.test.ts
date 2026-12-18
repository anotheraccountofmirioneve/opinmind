import { readFileSync } from 'node:fs'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { doc, getDoc, serverTimestamp, setDoc, writeBatch, type Firestore } from 'firebase/firestore'

const projectId = 'demo-opinmind'
let testEnvironment: RulesTestEnvironment

beforeAll(async () => {
  const rules = readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8')
  testEnvironment = await initializeTestEnvironment({
    projectId,
    firestore: { host: '127.0.0.1', port: 8080, rules },
  })
})

afterEach(async () => testEnvironment.clearFirestore())
afterAll(async () => testEnvironment.cleanup())

interface BootstrapOverrides {
  workspace?: Record<string, unknown>
  membership?: Record<string, unknown>
  profile?: Record<string, unknown>
}

function bootstrapBatch(db: Firestore, uid: string, email: string, workspaceId: string, overrides: BootstrapOverrides = {}) {
  const timestamp = serverTimestamp()
  const batch = writeBatch(db)
  batch.set(doc(db, 'users', uid), {
    id: uid,
    email,
    displayName: 'Test User',
    defaultWorkspaceId: workspaceId,
    createdAt: timestamp,
    updatedAt: timestamp,
    ...overrides.profile,
  })
  batch.set(doc(db, 'workspaces', workspaceId), {
    workspaceId,
    ownerId: uid,
    name: 'Test Workspace',
    createdAt: timestamp,
    updatedAt: timestamp,
    ...overrides.workspace,
  })
  batch.set(doc(db, 'workspaces', workspaceId, 'members', uid), {
    workspaceId,
    userId: uid,
    role: 'owner',
    joinedAt: timestamp,
    ...overrides.membership,
  })
  return batch
}

function validBusinessProfile(workspaceId: string) {
  return {
    workspaceId,
    name: 'Northstar Studio',
    industry: 'Technology',
    description: 'Builds software.',
    website: 'https://example.com',
    location: 'Toronto',
    targetAudience: 'Small businesses',
    primaryBusinessGoals: 'Grow subscriptions',
    updatedAt: serverTimestamp(),
  }
}

describe('initial workspace bootstrap rules', () => {
  it('allows an authenticated user with no membership to create a replacement workspace', async () => {
    const uid = 'orphaned-user'
    const email = 'orphaned@example.test'
    const oldWorkspaceId = 'workspace-without-membership'
    const newWorkspaceId = 'workspace-recovered-user'

    await testEnvironment.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), 'users', uid), {
        id: uid,
        email,
        displayName: 'Existing User',
        defaultWorkspaceId: oldWorkspaceId,
        createdAt: 'legacy-created-at',
        updatedAt: 'legacy-updated-at',
      })
      await setDoc(doc(context.firestore(), 'workspaces', oldWorkspaceId), {
        workspaceId: oldWorkspaceId,
        ownerId: 'another-user',
        name: 'Another Business',
        createdAt: 'legacy-created-at',
        updatedAt: 'legacy-updated-at',
      })
    })

    const db = testEnvironment.authenticatedContext(uid, { email }).firestore()
    const missingMembership = await assertSucceeds(getDoc(doc(db, 'workspaces', oldWorkspaceId, 'members', uid)))
    expect(missingMembership.exists()).toBe(false)
    await assertFails(setDoc(doc(db, 'workspaces', oldWorkspaceId, 'members', uid), {
      workspaceId: oldWorkspaceId,
      userId: uid,
      role: 'owner',
      joinedAt: serverTimestamp(),
    }))

    const timestamp = serverTimestamp()
    const batch = writeBatch(db)
    batch.set(doc(db, 'workspaces', newWorkspaceId), {
      workspaceId: newWorkspaceId,
      ownerId: uid,
      name: 'Recovered Workspace',
      createdAt: timestamp,
      updatedAt: timestamp,
    })
    batch.set(doc(db, 'workspaces', newWorkspaceId, 'members', uid), {
      workspaceId: newWorkspaceId,
      userId: uid,
      role: 'owner',
      joinedAt: timestamp,
    })
    batch.update(doc(db, 'users', uid), {
      defaultWorkspaceId: newWorkspaceId,
      updatedAt: timestamp,
    })

    await assertSucceeds(batch.commit())
    await assertFails(getDoc(doc(db, 'workspaces', oldWorkspaceId)))
    const membership = await assertSucceeds(getDoc(doc(db, 'workspaces', newWorkspaceId, 'members', uid)))
    expect(membership.data()?.role).toBe('owner')
  })

  it('allows one atomic profile, workspace and owner-membership batch', async () => {
    const uid = 'owner-one'
    const email = 'owner@example.test'
    const db = testEnvironment.authenticatedContext(uid, { email }).firestore()
    await assertSucceeds(bootstrapBatch(db, uid, email, 'workspace-owner-one').commit())

    const profile = await assertSucceeds(getDoc(doc(db, 'users', uid)))
    const workspace = await assertSucceeds(getDoc(doc(db, 'workspaces', 'workspace-owner-one')))
    const membership = await assertSucceeds(getDoc(doc(db, 'workspaces', 'workspace-owner-one', 'members', uid)))
    expect(profile.data()?.defaultWorkspaceId).toBe('workspace-owner-one')
    expect(workspace.data()?.ownerId).toBe(uid)
    expect(membership.data()?.role).toBe('owner')
  })

  it('rejects unauthenticated and partial workspace creation', async () => {
    const workspaceId = 'workspace-partial'
    const unauthenticatedDb = testEnvironment.unauthenticatedContext().firestore()
    const unauthenticatedBatch = writeBatch(unauthenticatedDb)
    unauthenticatedBatch.set(doc(unauthenticatedDb, 'workspaces', workspaceId), {
      workspaceId,
      ownerId: 'owner-two',
      name: 'Partial Workspace',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    await assertFails(unauthenticatedBatch.commit())

    const uid = 'owner-two'
    const email = 'owner2@example.test'
    const authenticatedDb = testEnvironment.authenticatedContext(uid, { email }).firestore()
    const partialBatch = writeBatch(authenticatedDb)
    partialBatch.set(doc(authenticatedDb, 'workspaces', workspaceId), {
      workspaceId,
      ownerId: uid,
      name: 'Partial Workspace',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    await assertFails(partialBatch.commit())
    const profile = await assertSucceeds(getDoc(doc(authenticatedDb, 'users', uid)))
    expect(profile.exists()).toBe(false)
  })

  it('links a legacy self profile without a workspace exactly once in an atomic batch', async () => {
    const uid = 'legacy-user'
    const email = 'legacy@example.test'
    const workspaceId = 'workspace-legacy-user'
    await testEnvironment.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), 'users', uid), {
        id: uid,
        email,
        displayName: 'Legacy User',
        defaultWorkspaceId: null,
        createdAt: 'legacy-created-at',
        updatedAt: 'legacy-updated-at',
      })
    })

    const db = testEnvironment.authenticatedContext(uid, { email }).firestore()
    const timestamp = serverTimestamp()
    const batch = writeBatch(db)
    batch.set(doc(db, 'workspaces', workspaceId), {
      workspaceId,
      ownerId: uid,
      name: 'Legacy Workspace',
      createdAt: timestamp,
      updatedAt: timestamp,
    })
    batch.set(doc(db, 'workspaces', workspaceId, 'members', uid), {
      workspaceId,
      userId: uid,
      role: 'owner',
      joinedAt: timestamp,
    })
    batch.update(doc(db, 'users', uid), { defaultWorkspaceId: workspaceId, updatedAt: timestamp })

    await assertSucceeds(batch.commit())
    const profile = await assertSucceeds(getDoc(doc(db, 'users', uid)))
    expect(profile.data()?.defaultWorkspaceId).toBe(workspaceId)
  })

  const invalidBootstrapCases: Array<[string, BootstrapOverrides]> = [
    ['a different workspace owner', { workspace: { ownerId: 'someone-else' } }],
    ['a non-owner bootstrap role', { membership: { role: 'admin' } }],
    ['a profile for a different UID', { profile: { id: 'someone-else' } }],
    ['a profile pointing to another workspace', { profile: { defaultWorkspaceId: 'other-workspace' } }],
    ['a membership for a different UID', { membership: { userId: 'someone-else' } }],
  ]

  it.each(invalidBootstrapCases)('rejects bootstrap with %s', async (_description, overrides) => {
    const uid = 'owner-three'
    const email = 'owner3@example.test'
    const db = testEnvironment.authenticatedContext(uid, { email }).firestore()
    await assertFails(bootstrapBatch(db, uid, email, 'workspace-owner-three', overrides).commit())
  })

  it('rejects a second workspace bootstrap and client edits to the profile or owner role', async () => {
    const uid = 'owner-four'
    const email = 'owner4@example.test'
    const db = testEnvironment.authenticatedContext(uid, { email }).firestore()
    await assertSucceeds(bootstrapBatch(db, uid, email, 'workspace-owner-four').commit())
    await assertFails(bootstrapBatch(db, uid, email, 'workspace-owner-four-again').commit())
    await assertFails(setDoc(doc(db, 'users', uid), {
      id: uid,
      email,
      displayName: 'Changed',
      defaultWorkspaceId: 'attacker-workspace',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }))
    await assertFails(setDoc(doc(db, 'workspaces', 'workspace-owner-four', 'members', uid), {
      workspaceId: 'workspace-owner-four',
      userId: uid,
      role: 'admin',
      joinedAt: serverTimestamp(),
    }))
  })
})

describe('workspace membership isolation and roles', () => {
  beforeEach(async () => {
    await testEnvironment.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore()
      const workspaceId = 'workspace-shared'
      const timestamp = new Date().toISOString()
      await setDoc(doc(db, 'workspaces', workspaceId), {
        workspaceId,
        ownerId: 'owner-five',
        name: 'Shared Workspace',
        createdAt: timestamp,
        updatedAt: timestamp,
      })
      for (const [userId, role] of [['owner-five', 'owner'], ['editor-five', 'editor'], ['viewer-five', 'viewer']]) {
        await setDoc(doc(db, 'workspaces', workspaceId, 'members', userId), {
          workspaceId,
          userId,
          role,
          joinedAt: timestamp,
        })
      }
    })
  })

  it('allows members to read only their own workspace and enforces editor/viewer writes', async () => {
    const workspaceId = 'workspace-shared'
    const viewerDb = testEnvironment.authenticatedContext('viewer-five').firestore()
    const editorDb = testEnvironment.authenticatedContext('editor-five').firestore()
    const outsiderDb = testEnvironment.authenticatedContext('outsider-five').firestore()

    await assertSucceeds(getDoc(doc(viewerDb, 'workspaces', workspaceId)))
    await assertFails(getDoc(doc(outsiderDb, 'workspaces', workspaceId)))
    await assertFails(getDoc(doc(viewerDb, 'users', 'owner-five')))
    await assertFails(setDoc(doc(viewerDb, 'workspaces', workspaceId, 'campaigns', 'viewer-campaign'), { workspaceId, name: 'Denied' }))
    await assertSucceeds(setDoc(doc(editorDb, 'workspaces', workspaceId, 'campaigns', 'editor-campaign'), { workspaceId, name: 'Allowed' }))
  })

  it('isolates business profiles and limits writes to valid profiles by editable members', async () => {
    const workspaceId = 'workspace-shared'
    const editorDb = testEnvironment.authenticatedContext('editor-five').firestore()
    const viewerDb = testEnvironment.authenticatedContext('viewer-five').firestore()
    const outsiderDb = testEnvironment.authenticatedContext('outsider-five').firestore()
    const profileRef = doc(editorDb, 'workspaces', workspaceId, 'businessProfiles', 'primary')

    await assertSucceeds(setDoc(profileRef, validBusinessProfile(workspaceId)))
    await assertSucceeds(setDoc(profileRef, { ...validBusinessProfile(workspaceId), name: 'Updated Studio' }))
    await assertSucceeds(getDoc(doc(viewerDb, 'workspaces', workspaceId, 'businessProfiles', 'primary')))
    await assertFails(getDoc(doc(outsiderDb, 'workspaces', workspaceId, 'businessProfiles', 'primary')))
    await assertFails(setDoc(doc(viewerDb, 'workspaces', workspaceId, 'businessProfiles', 'primary'), validBusinessProfile(workspaceId)))
    await assertFails(setDoc(doc(editorDb, 'workspaces', 'workspace-other', 'businessProfiles', 'primary'), validBusinessProfile('workspace-other')))
    await assertFails(setDoc(doc(editorDb, 'workspaces', workspaceId, 'businessProfiles', 'another'), validBusinessProfile(workspaceId)))
    await assertFails(setDoc(profileRef, { ...validBusinessProfile(workspaceId), unapprovedField: true }))
  })
})
