// Who is signed in, and whether it's the owner.
import { useEffect, useState } from 'react'
import {
  browserPopupRedirectResolver,
  getRedirectResult,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithRedirect,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth'
import { clearIndexedDbPersistence, terminate } from 'firebase/firestore'
import { OWNER_EMAIL } from '@/config.ts'
import { isOwnerAccount } from '@/domain/owner.ts'
import { auth, db, keepsDeviceCopy } from '@/firebase.ts'

export type Session =
  | { status: 'loading' }
  | { status: 'signedOut'; error?: string }
  | { status: 'notAllowed'; email: string | null }
  | { status: 'owner'; uid: string }

const isOwner = (user: User | null) => isOwnerAccount(user, OWNER_EMAIL)

export function sessionOf(user: User | null): Session {
  if (!user) return { status: 'signedOut' }
  if (!isOwner(user)) return { status: 'notAllowed', email: user.email }
  return { status: 'owner', uid: user.uid }
}

// Set just before leaving for Google, so the helper that finishes sign-in (and the Google
// script it loads) is used only when coming back from it.
const SIGNING_IN = 'app-signing-in'
// Set when signing out couldn't remove the copy of the data on this device.
const SIGN_OUT_UNFINISHED = 'app-sign-out-unfinished'
const DIDNT_FINISH = 'Sign-in didn’t finish. Try again.'
const STILL_FINISHING = 'Still finishing sign-in… If nothing happens, try again.'

// Finishing a sign-in runs once per page load, here rather than in a component, so it
// behaves the same in development (where React runs effects twice) and in production.
// sessionStorage throws where site storage is blocked; then sign-in just can't resume.
function storage(action: (s: Storage) => string | null | void): string | null {
  try {
    return action(sessionStorage) ?? null
  } catch {
    return null
  }
}

// Google's script can stall on a bad connection, with no timeout of its own until it
// loads. After this long the app goes on; a sign-in that finishes later still shows.
const FINISH_TIMEOUT_MS = 15_000

const finished: Promise<string | undefined> =
  storage((s) => s.getItem(SIGNING_IN)) === null
    ? Promise.resolve(undefined)
    : (storage((s) => s.removeItem(SIGNING_IN)),
      Promise.race([
        getRedirectResult(auth, browserPopupRedirectResolver).then(
          () => undefined,
          (error: unknown) => {
            console.error(error)
            return DIDNT_FINISH
          },
        ),
        new Promise<string>((resolve) =>
          setTimeout(() => resolve(STILL_FINISHING), FINISH_TIMEOUT_MS),
        ),
      ]))

// Back from Google without signing in, restored from the browser's page cache.
window.addEventListener('pageshow', (event) => {
  if (event.persisted) storage((s) => s.removeItem(SIGNING_IN))
})

// Read once per page load.
const unfinished = storage((s) => s.getItem(SIGN_OUT_UNFINISHED)) !== null
storage((s) => s.removeItem(SIGN_OUT_UNFINISHED))

/** A message if the last sign-out couldn't remove the data on this device. */
export function signOutProblem(): string | undefined {
  return unfinished
    ? 'Signed out, but your data is still on this device. Close the app’s other windows, then sign in and out again.'
    : undefined
}

/** The session, once sign-in has finished restoring: data is loaded only after that. */
export function useSession(): Session {
  const [session, setSession] = useState<Session>({ status: 'loading' })
  useEffect(() => {
    let stop = () => {}
    let stopped = false
    void finished.then((error) => {
      if (stopped) return
      stop = onAuthStateChanged(auth, (user) => {
        if (user) error = undefined // signed in after all: the message no longer applies
        const next = sessionOf(user)
        setSession(next.status === 'signedOut' && error ? { ...next, error } : next)
      })
    })
    return () => {
      stopped = true
      stop()
    }
  }, [])
  return session
}

/**
 * Leaves for Google's sign-in. A redirect, not a popup: popups are unreliable in an
 * installed app on a phone. Resolves with an error message if it couldn't start.
 */
export async function signIn(): Promise<string | undefined> {
  try {
    sessionStorage.setItem(SIGNING_IN, '1')
  } catch {
    return 'This browser blocks site storage, which sign-in needs.'
  }
  try {
    // Always Google's account picker: a phone with several accounts never picks one silently.
    const google = new GoogleAuthProvider()
    google.setCustomParameters({ prompt: 'select_account' })
    await signInWithRedirect(auth, google, browserPopupRedirectResolver)
    return undefined
  } catch (error) {
    console.error(error)
    storage((s) => s.removeItem(SIGNING_IN))
    return 'Couldn’t reach Google. Check the connection and try again.'
  }
}

/**
 * Signs out. When the owner signs out of the installed app, also deletes the copy of
 * the data kept on the device, then reloads: Firestore can't be used again once stopped.
 * Home asks first if anything hasn't synced. Signing out on the "Not allowed" screen
 * keeps the copy, so unsynced changes are never lost.
 */
export async function signOut() {
  const owner = isOwner(auth.currentUser)
  await firebaseSignOut(auth)
  if (!keepsDeviceCopy || !owner) return
  try {
    await terminate(db)
    await clearIndexedDbPersistence(db)
  } catch (error) {
    // Usually the app is open in another window, which still uses the copy.
    console.error(error)
    storage((s) => s.setItem(SIGN_OUT_UNFINISHED, '1'))
  }
  location.reload()
}
