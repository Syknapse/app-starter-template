import { expect, test } from '@playwright/test'
import { addNote, OWNER, remoteNotes, resetEmulators, seedNotes, signInAs } from './helpers.ts'

test.beforeEach(async ({ request }) => {
  await resetEmulators(request)
})

test('writes, edits and deletes a note, with undo', async ({ page, request }) => {
  await signInAs(page, OWNER.email)
  await addNote(page, 'Shopping\nMilk and bread')
  const item = page.getByRole('button', { name: /Shopping/ })
  await expect(item).toContainText('Milk and bread')
  await expect.poll(() => remoteNotes(request)).toEqual(['Shopping\nMilk and bread'])

  await item.click()
  const editor = page.getByRole('dialog', { name: 'Note' })
  await editor.getByLabel('Note').fill('Shopping\nMilk, bread and eggs')
  await editor.getByRole('button', { name: 'Save' }).click()
  await expect(item).toContainText('eggs')
  await expect.poll(() => remoteNotes(request)).toEqual(['Shopping\nMilk, bread and eggs'])

  await item.click()
  await editor.getByRole('button', { name: 'Delete' }).click()
  await page
    .getByRole('dialog', { name: 'Delete this note?' })
    .getByRole('button', { name: 'Delete' })
    .click()
  await expect(item).toBeHidden()
  await expect.poll(() => remoteNotes(request)).toEqual([])

  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(item).toBeVisible()
  await expect.poll(() => remoteNotes(request)).toEqual(['Shopping\nMilk, bread and eggs'])
})

test('refuses an empty note', async ({ page }) => {
  await signInAs(page, OWNER.email)
  await page.getByRole('button', { name: 'New note' }).click()
  const editor = page.getByRole('dialog', { name: 'New note' })
  await editor.getByRole('button', { name: 'Save' }).click()
  await expect(editor.getByRole('alert')).toHaveText('Write something first.')
})

test('asks before discarding changes', async ({ page }) => {
  await signInAs(page, OWNER.email)
  await page.getByRole('button', { name: 'New note' }).click()
  const editor = page.getByRole('dialog', { name: 'New note' })
  await editor.getByLabel('Note').fill('Half a thought')
  await editor.getByRole('button', { name: 'Cancel' }).click()
  const question = page.getByRole('dialog', { name: 'Discard changes?' })
  await question.getByRole('button', { name: 'Keep editing' }).click()
  await expect(editor.getByLabel('Note')).toHaveValue('Half a thought')
  await editor.getByRole('button', { name: 'Cancel' }).click()
  await question.getByRole('button', { name: 'Discard' }).click()
  await expect(editor).toBeHidden()
})

test('each note has its own address, and back closes it', async ({ page, request }) => {
  await seedNotes(request, [{ id: 'n1', text: 'First note' }])
  await signInAs(page, OWNER.email)
  await page.getByRole('button', { name: 'First note' }).click()
  await expect(page).toHaveURL(/\/notes\/n1$/)
  await page.goBack()
  await expect(page.getByRole('dialog', { name: 'Note' })).toBeHidden()
  await expect(page).toHaveURL(/\/$/)

  await page.goto('/notes/n1')
  await expect(page.getByRole('dialog', { name: 'Note' }).getByLabel('Note')).toHaveValue(
    'First note',
  )
  await page.goto('/notes/missing')
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('button', { name: 'First note' })).toBeVisible()
})
