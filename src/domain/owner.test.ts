import { describe, expect, it } from 'vitest'
import { isOwnerAccount } from './owner.ts'

describe('isOwnerAccount', () => {
  const OWNER = 'owner@example.com'

  it('lets in the owner’s verified email, whatever its capitals', () => {
    expect(isOwnerAccount({ email: 'owner@example.com', emailVerified: true }, OWNER)).toBe(true)
    expect(isOwnerAccount({ email: 'Owner@Example.com', emailVerified: true }, OWNER)).toBe(true)
  })

  it('keeps out anyone else, an unverified email, and no account', () => {
    expect(isOwnerAccount({ email: 'someone@example.com', emailVerified: true }, OWNER)).toBe(false)
    expect(isOwnerAccount({ email: OWNER, emailVerified: false }, OWNER)).toBe(false)
    expect(isOwnerAccount({ email: null, emailVerified: true }, OWNER)).toBe(false)
    expect(isOwnerAccount(null, OWNER)).toBe(false)
  })
})
