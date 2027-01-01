import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { OWNER, resetEmulators, seedNotes, signInAs } from './helpers.ts'

test.beforeEach(async ({ request }) => {
  await resetEmulators(request)
})

test('shows the version and saves a backup of everything', async ({ page, request }) => {
  await seedNotes(request, [{ id: 'n1', text: 'Keep me' }])
  await signInAs(page, OWNER.email)
  await expect(page.getByRole('button', { name: 'Keep me' })).toBeVisible()
  await page.getByRole('button', { name: 'Menu' }).click()
  const menu = page.getByRole('dialog', { name: 'Menu' })
  const { version } = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string }
  await expect(menu).toContainText(`v${version}`)
  await expect(menu.getByRole('button', { name: /Update/ })).toContainText('Up to date')

  const download = page.waitForEvent('download')
  await menu.getByRole('button', { name: /Back up/ }).click()
  const file = await download
  expect(file.suggestedFilename()).toMatch(/^my-app-\d{4}-\d{2}-\d{2}\.json$/)
  const backup = JSON.parse(readFileSync(await file.path(), 'utf8')) as {
    notes: { text: string }[]
  }
  expect(backup.notes.map((n) => n.text)).toEqual(['Keep me'])
})
