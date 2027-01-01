import { existsSync } from 'node:fs'
import { defineConfig, devices } from '@playwright/test'

// Claude's cloud sessions have one Chromium, which may not match this Playwright version:
// use it there. CI installs the matching browser itself.
const CLOUD_CHROMIUM = '/opt/pw-browsers/chromium'
const executablePath = !process.env.CI && existsSync(CLOUD_CHROMIUM) ? CLOUD_CHROMIUM : undefined

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  retries: 0, // a privacy test that fails only sometimes must stay red
  workers: 1, // the tests share one set of emulators and reset them
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'off',
    launchOptions: { executablePath },
  },
  projects: [{ name: 'phone', use: { ...devices['Pixel 7'] } }],
  webServer: {
    // The built app (the dev server can reload mid-test while it optimises dependencies),
    // in test mode so it always uses the emulators, even where real settings exist. Built
    // to its own folder, so dist/ is never a test build.
    command:
      'npx firebase emulators:exec --project demo-app --only firestore,auth "vite build --mode test --outDir node_modules/.e2e-dist && vite preview --mode test --outDir node_modules/.e2e-dist --port 5173 --strictPort"',
    timeout: 120_000,
    // Let the emulators shut down cleanly, or the Firestore one outlives the run.
    gracefulShutdown: { signal: 'SIGTERM', timeout: 10_000 },
    url: 'http://localhost:5173',
    reuseExistingServer: false, // a server already on 5173 may have no emulators
  },
})
