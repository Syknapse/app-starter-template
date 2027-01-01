// Shared e2e setup: made-up accounts and notes in the emulators, never real data.
import { expect, type APIRequestContext, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'

const PROJECT = 'demo-app'
const accounts = `http://localhost:9099/identitytoolkit.googleapis.com/v1/projects/${PROJECT}`
const documents = `http://localhost:8080/v1/projects/${PROJECT}/databases/(default)/documents`
const admin = { authorization: 'Bearer owner' } // the emulators' admin token: rules don't apply

const config = JSON.parse(readFileSync('app.config.json', 'utf8')) as { ownerEmail: string }

export const LOCAL = ['http://localhost:5173', 'http://localhost:8080', 'http://localhost:9099']
export const OWNER = { uid: 'owner-id', email: config.ownerEmail }
export const OTHER = { uid: 'someone-else', email: 'someone@example.com' }

/** Empties both emulators and creates the two test accounts. */
export async function resetEmulators(request: APIRequestContext) {
  const clearAuth = await request.delete(
    `http://localhost:9099/emulator/v1/projects/${PROJECT}/accounts`,
  )
  expect(clearAuth.ok()).toBe(true)
  const clearData = await request.delete(
    `http://localhost:8080/emulator/v1/projects/${PROJECT}/databases/(default)/documents`,
  )
  expect(clearData.ok()).toBe(true)
  const users = [OWNER, OTHER].map(({ uid, email }) => ({
    localId: uid,
    email,
    emailVerified: true,
    providerUserInfo: [{ providerId: 'google.com', rawId: `google-${uid}`, email }],
  }))
  const res = await request.post(`${accounts}/accounts:batchCreate`, {
    headers: admin,
    data: { users },
  })
  expect(res.ok()).toBe(true)
}

/** Writes notes straight into the emulator, as the app would store them. */
export async function seedNotes(request: APIRequestContext, notes: { id: string; text: string }[]) {
  const now = { timestampValue: new Date().toISOString() }
  for (const { id, text } of notes) {
    const res = await request.patch(`${documents}/users/${OWNER.uid}/notes/${id}`, {
      headers: admin,
      data: { fields: { text: { stringValue: text }, createdAt: now, updatedAt: now } },
    })
    expect(res.ok()).toBe(true)
  }
}

/** Deletes a note as another device would. */
export async function deleteRemotely(request: APIRequestContext, id: string) {
  const res = await request.delete(`${documents}/users/${OWNER.uid}/notes/${id}`, {
    headers: admin,
  })
  expect(res.ok()).toBe(true)
}

/** The notes the server holds, as text. */
export async function remoteNotes(request: APIRequestContext): Promise<string[]> {
  const res = await request.get(`${documents}/users/${OWNER.uid}/notes`, { headers: admin })
  expect(res.ok()).toBe(true)
  const body = (await res.json()) as {
    documents?: { fields: { text: { stringValue: string } } }[]
  }
  return (body.documents ?? []).map((d) => d.fields.text.stringValue).sort()
}

/** Goes through Google sign-in; the emulator's account picker stands in for Google's. */
export async function signInAs(page: Page, email: string) {
  await page.goto('/')
  await page.getByRole('button', { name: 'Continue with Google' }).click()
  // The picker wires up its clicks only once loaded.
  await page.waitForURL('http://localhost:9099/emulator/auth/handler**', { waitUntil: 'load' })
  await page.getByText(email).click()
  await page.waitForURL('http://localhost:5173/**')
}

/** Collects console errors and any request that leaves the machine. */
export function watchPage(page: Page) {
  const problems: string[] = []
  page.on('console', (m) => m.type() === 'error' && problems.push(`console: ${m.text()}`))
  page.on('pageerror', (e) => problems.push(`page error: ${e.message}`))
  page.on('request', (r) => {
    if (!LOCAL.some((origin) => r.url().startsWith(origin)) && !r.url().startsWith('data:'))
      problems.push(`outside request: ${r.url()}`)
  })
  return problems
}

/** Writes a new note with the + button. */
export async function addNote(page: Page, text: string) {
  await page.getByRole('button', { name: 'New note' }).click()
  const editor = page.getByRole('dialog', { name: 'New note' })
  await editor.getByLabel('Note').fill(text)
  await editor.getByRole('button', { name: 'Save' }).click()
  await expect(editor).toBeHidden()
}
