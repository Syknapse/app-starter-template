import { expect, test } from '@playwright/test'
import { addNote, OWNER, remoteNotes, resetEmulators, signInAs } from './helpers.ts'

test.beforeEach(async ({ request }) => {
  await resetEmulators(request)
})

test('the installed app keeps working offline and syncs once back', async ({
  page,
  context,
  request,
}) => {
  // As if installed on the phone (TEST_INSTALLED in src/data/deviceCache.ts).
  await page.addInitScript("localStorage.setItem('app-test-installed', '1')")
  await signInAs(page, OWNER.email)
  await expect(page.getByText('No notes yet.')).toBeVisible()

  await context.setOffline(true)
  await addNote(page, 'Written offline')
  await expect(page.getByRole('button', { name: 'Written offline' })).toBeVisible()
  await expect(page.getByText(/Not synced yet/)).toBeVisible()

  await context.setOffline(false)
  await expect(page.getByText(/Not synced yet/)).toBeHidden({ timeout: 30_000 })
  await expect.poll(() => remoteNotes(request)).toEqual(['Written offline'])
})

test('a browser tab says to keep the page open while changes wait', async ({ page, context }) => {
  await signInAs(page, OWNER.email)
  await expect(page.getByText('No notes yet.')).toBeVisible()
  await context.setOffline(true)
  await addNote(page, 'Written offline')
  await expect(page.getByText(/keep this page open/)).toBeVisible()
  await context.setOffline(false)
  await expect(page.getByText(/Not synced yet/)).toBeHidden({ timeout: 30_000 })
})
