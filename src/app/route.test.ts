import { describe, expect, it } from 'vitest'
import { parseRoute, pathOf } from './route.ts'

describe('routes', () => {
  it('reads and writes the addresses', () => {
    expect(parseRoute('/')).toEqual({})
    expect(parseRoute('/notes/abc_123')).toEqual({ note: 'abc_123' })
    expect(parseRoute('/notes/new')).toEqual({ note: 'new' })
    expect(pathOf({ note: 'abc' })).toBe('/notes/abc')
    expect(pathOf({})).toBe('/')
  })

  it('treats any other address as the list', () => {
    expect(parseRoute('/notes/')).toEqual({})
    expect(parseRoute('/notes/a/b')).toEqual({})
    expect(parseRoute('/elsewhere')).toEqual({})
  })
})
