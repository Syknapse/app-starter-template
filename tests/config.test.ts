// The app and the security rules must name the same owner.
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

it('uses the same owner email as the security rules', () => {
  const config = JSON.parse(readFileSync('app.config.json', 'utf8')) as { ownerEmail: string }
  const rules = readFileSync('firestore.rules', 'utf8')
  const ruled = /function ownerEmail\(\) \{\s*return '([^']+)';/.exec(rules)?.[1]
  expect(ruled).toBe(config.ownerEmail)
})

it('keeps the owner email trimmed and lowercase, as Google sends it', () => {
  const config = JSON.parse(readFileSync('app.config.json', 'utf8')) as { ownerEmail: string }
  expect(config.ownerEmail).toBe(config.ownerEmail.trim().toLowerCase())
})
