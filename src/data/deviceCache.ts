// Whether the app keeps its copy of the data on this device.
//
// Only when it runs installed (added to the home screen): a browser tab on a computer
// that isn't the owner's keeps nothing once closed. The installed app keeps everything,
// so it opens and saves without signal, and syncs when it's back online.
import {
  memoryLocalCache,
  persistentLocalCache,
  persistentMultipleTabManager,
  type FirestoreLocalCache,
} from 'firebase/firestore'

/** Set by the e2e tests, which can't install the app. Read only with the emulators. */
export const TEST_INSTALLED = 'app-test-installed'

export function runsInstalled(usesEmulators: boolean): boolean {
  if (matchMedia('(display-mode: standalone)').matches) return true
  if ((navigator as { standalone?: boolean }).standalone) return true // iPhone home screen
  if (!usesEmulators) return false
  try {
    return localStorage.getItem(TEST_INSTALLED) === '1'
  } catch {
    return false
  }
}

export function localCache(installed: boolean): FirestoreLocalCache {
  return installed
    ? persistentLocalCache({ tabManager: persistentMultipleTabManager() })
    : memoryLocalCache()
}
