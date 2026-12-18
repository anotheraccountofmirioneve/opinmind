import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    browserName: 'chromium',
    headless: true,
  },
  webServer: {
    command: 'pnpm exec vite --host 127.0.0.1 --port 4173 --mode test',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      VITE_FIREBASE_API_KEY: 'emulator-web-api-key',
      VITE_FIREBASE_AUTH_DOMAIN: 'demo-opinmind.firebaseapp.com',
      VITE_FIREBASE_PROJECT_ID: 'demo-opinmind',
      VITE_FIREBASE_STORAGE_BUCKET: 'demo-opinmind.appspot.com',
      VITE_FIREBASE_MESSAGING_SENDER_ID: '123456789',
      VITE_FIREBASE_APP_ID: '1:123456789:web:emulator',
      VITE_FIREBASE_USE_EMULATORS: 'true',
    },
  },
})
