import { expect, test } from '@playwright/test'
import { OTHER, OWNER, resetEmulators, signInAs, watchPage } from './helpers.ts'

test.beforeEach(async ({ request }) => {
  await resetEmulators(request)
})

// Signing in loads Google's sign-in page and script; once signed in, the app talks only to
// its own address and the database.
test('the owner signs in and sees their notes, with nothing leaving the machine', async ({
  page,
}) => {
  await signInAs(page, OWNER.email)
  await expect(page.getByText('No notes yet.')).toBeVisible()
  const problems = watchPage(page)
  await page.reload()
  await expect(page.getByText('No notes yet.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Menu' })).toBeVisible()
  expect(problems).toEqual([])
})

test('anyone else is turned away, and can switch account', async ({ page }) => {
  await signInAs(page, OTHER.email)
  await expect(page.getByRole('heading', { name: `${OTHER.email} isn’t allowed` })).toBeVisible()
  await page.getByRole('button', { name: 'Use another account' }).click()
  await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible()
})

test('the owner signs out from the menu', async ({ page }) => {
  await signInAs(page, OWNER.email)
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('dialog', { name: 'Menu' }).getByRole('button', { name: 'Sign out' }).click()
  await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible()
})
