import { describe, expect, it } from 'vitest'
import { getMissingFirebaseConfig } from '../../src/services/firebase/firebase.config'

describe('Firebase configuration validation', () => {
  it('reports all required values when configuration is absent', () => {
    expect(getMissingFirebaseConfig({})).toEqual([
      'VITE_FIREBASE_API_KEY',
      'VITE_FIREBASE_AUTH_DOMAIN',
      'VITE_FIREBASE_PROJECT_ID',
      'VITE_FIREBASE_STORAGE_BUCKET',
      'VITE_FIREBASE_MESSAGING_SENDER_ID',
      'VITE_FIREBASE_APP_ID',
    ])
  })

  it('reports missing and blank required values', () => {
    expect(getMissingFirebaseConfig({
      apiKey: 'key',
      authDomain: ' ',
      projectId: 'project',
      storageBucket: '',
      messagingSenderId: 'sender',
    })).toEqual([
      'VITE_FIREBASE_AUTH_DOMAIN',
      'VITE_FIREBASE_STORAGE_BUCKET',
      'VITE_FIREBASE_APP_ID',
    ])
  })

  it('does not require optional Analytics measurement ID', () => {
    expect(getMissingFirebaseConfig({
      apiKey: 'key',
      authDomain: 'example.firebaseapp.com',
      projectId: 'project',
      storageBucket: 'example.appspot.com',
      messagingSenderId: 'sender',
      appId: 'app',
    })).toEqual([])
  })
})
