// Connects to Firebase. Only the deploy build talks to the real project; every other
// build (development, tests, CI, `npm run build`) talks only to the emulators on this
// machine, so a local or agent run can never reach real data.
import { initializeApp } from 'firebase/app'
import {
  browserLocalPersistence,
  connectAuthEmulator,
  indexedDBLocalPersistence,
  initializeAuth,
} from 'firebase/auth'
import { connectFirestoreEmulator, initializeFirestore } from 'firebase/firestore'
import config from '../app.config.json'
import { localCache, runsInstalled } from '@/data/deviceCache.ts'

// Fixed at build time.
export const usesEmulators = import.meta.env.MODE !== 'deploy'

function production() {
  const real = config.firebase as {
    projectId: string
    apiKey: string
    appId: string
  } | null
  if (!real) throw new Error('No Firebase project in app.config.json yet: run the setup first.')
  // The app's own address as the sign-in domain, so sign-in stays on it (needed on phones).
  return { ...real, authDomain: `${real.projectId}.web.app` }
}

const app = initializeApp(
  usesEmulators
    ? { apiKey: 'demo-key', projectId: 'demo-app', authDomain: 'localhost' }
    : production(),
)

// No sign-in helper here: it loads a Google script on every open. session.ts passes it
// only while signing in. Signed in, the app talks to nothing but Firestore.
export const auth = initializeAuth(app, {
  persistence: [indexedDBLocalPersistence, browserLocalPersistence],
})

/** The installed app keeps a copy of the data on the device, so it works offline. */
export const keepsDeviceCopy = runsInstalled(usesEmulators)
// Asks the browser never to clear the device copy to free space: it may hold writes
// that haven't synced yet. Installed apps are usually granted this.
if (keepsDeviceCopy) navigator.storage?.persist?.().catch(() => {})
export const db = initializeFirestore(app, { localCache: localCache(keepsDeviceCopy) })

if (usesEmulators) {
  connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, 'localhost', 8080)
}
