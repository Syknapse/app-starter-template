// Security rules tests: the most important tests in the project. They run only against
// the emulator, with made-up accounts and data.
import { readFileSync } from 'node:fs'
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
  type TokenOptions,
} from '@firebase/rules-unit-testing'
import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type DocumentData,
  type Firestore,
} from 'firebase/firestore'
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest'

const rules = readFileSync('firestore.rules', 'utf8')
const OWNER_EMAIL = /function ownerEmail\(\) \{\s*return '([^']+)';/.exec(rules)?.[1] ?? ''
if (!OWNER_EMAIL) throw new Error('ownerEmail() not found in firestore.rules')

const OWNER = 'owner-id'
const google = (email: string, verified = true) => ({
  email,
  email_verified: verified,
  firebase: { sign_in_provider: 'google.com' as const },
})

let env: RulesTestEnvironment
let owner: Firestore

const asUser = (uid: string, token: TokenOptions) =>
  env.authenticatedContext(uid, token).firestore() as unknown as Firestore

beforeAll(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-app', firestore: { rules } })
})

afterAll(async () => {
  await env.cleanup()
})

beforeEach(async () => {
  await env.clearFirestore()
  owner = asUser(OWNER, google(OWNER_EMAIL))
})

const notePath = (uid = OWNER, id = 'n1') => `users/${uid}/notes/${id}`

function note(extra: DocumentData = {}): DocumentData {
  return {
    text: 'A made-up note.',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    ...extra,
  }
}

describe('who can get in', () => {
  it('lets the owner write, read and delete their own notes', async () => {
    await assertSucceeds(setDoc(doc(owner, notePath()), note()))
    await assertSucceeds(getDoc(doc(owner, notePath())))
    await assertSucceeds(deleteDoc(doc(owner, notePath())))
  })

  it('keeps out someone signed out', async () => {
    const nobody = env.unauthenticatedContext().firestore() as unknown as Firestore
    await assertFails(getDoc(doc(nobody, notePath())))
    await assertFails(setDoc(doc(nobody, notePath()), note()))
  })

  it('keeps out another Google account, even in its own space', async () => {
    const other = asUser('other-id', google('someone@example.com'))
    await assertFails(getDoc(doc(other, notePath())))
    await assertFails(setDoc(doc(other, notePath('other-id')), note()))
  })

  it('lets the owner in whatever the capitals in their email', async () => {
    const capitals = asUser(OWNER, google(OWNER_EMAIL.toUpperCase()))
    await assertSucceeds(setDoc(doc(capitals, notePath()), note()))
  })

  it('keeps out the owner’s email when unverified or not from Google', async () => {
    const unverified = asUser(OWNER, google(OWNER_EMAIL, false))
    await assertFails(getDoc(doc(unverified, notePath())))
    const password = asUser(OWNER, {
      email: OWNER_EMAIL,
      email_verified: true,
      firebase: { sign_in_provider: 'password' as const },
    })
    await assertFails(getDoc(doc(password, notePath())))
  })

  it('keeps the owner to their own space', async () => {
    await assertFails(setDoc(doc(owner, notePath('someone-else')), note()))
    await assertFails(setDoc(doc(owner, 'elsewhere/n1'), note()))
  })
})

describe('what a note may hold', () => {
  it('refuses empty, too long or unexpected content', async () => {
    await assertFails(setDoc(doc(owner, notePath()), note({ text: '  ' })))
    await assertFails(setDoc(doc(owner, notePath()), note({ text: 'a'.repeat(10_001) })))
    await assertFails(setDoc(doc(owner, notePath()), note({ text: 42 })))
    await assertFails(setDoc(doc(owner, notePath()), note({ extra: true })))
    const { text: _, ...noText } = note()
    await assertFails(setDoc(doc(owner, notePath()), noText))
  })

  it('needs the server’s time, and no creation date far in the future', async () => {
    await assertFails(setDoc(doc(owner, notePath()), note({ updatedAt: Timestamp.now() })))
    const later = Timestamp.fromMillis(Date.now() + 2 * 86_400_000)
    await assertFails(setDoc(doc(owner, notePath()), note({ createdAt: later })))
  })

  it('restores a deleted note with its old creation date (Undo)', async () => {
    const lastYear = Timestamp.fromMillis(Date.now() - 365 * 86_400_000)
    await assertSucceeds(setDoc(doc(owner, notePath()), note({ createdAt: lastYear })))
  })

  it('edits the text but never the creation date', async () => {
    await assertSucceeds(setDoc(doc(owner, notePath()), note()))
    await assertSucceeds(
      updateDoc(doc(owner, notePath()), { text: 'Changed', updatedAt: serverTimestamp() }),
    )
    await assertFails(
      updateDoc(doc(owner, notePath()), {
        createdAt: Timestamp.fromMillis(0),
        updatedAt: serverTimestamp(),
      }),
    )
  })
})
