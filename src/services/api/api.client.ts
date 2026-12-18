import { getFirebaseApp } from '../firebase/firebase.config'

interface OpenMindCallableInput {
  workspaceId: string
  prompt: string
  taskType: 'research' | 'strategy' | 'content' | 'campaign' | 'media' | 'analytics'
}

export async function requestOpenMind(input: OpenMindCallableInput): Promise<never> {
  const app = await getFirebaseApp()
  const { httpsCallable, getFunctions } = await import('firebase/functions')
  const call = httpsCallable<OpenMindCallableInput, never>(getFunctions(app, 'us-central1'), 'requestOpenMind')
  const response = await call(input)
  return response.data
}
