import { describe, expect, it } from 'vitest'
import { checkDue } from './useUpdate.ts'

const DAY = 86_400_000

describe('checking for a new version on return', () => {
  it('checks when never checked, or a day or more ago', () => {
    expect(checkDue(null, 1000)).toBe(true)
    expect(checkDue(1000, 1000 + DAY)).toBe(true)
    expect(checkDue(1000, 1000 + 3 * DAY)).toBe(true)
  })

  it('waits within the day', () => {
    expect(checkDue(1000, 1000)).toBe(false)
    expect(checkDue(1000, 1000 + DAY - 1)).toBe(false)
  })

  it('checks when the clock went back', () => {
    expect(checkDue(5 * DAY, 2 * DAY)).toBe(true)
  })
})
