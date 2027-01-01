import { describe, expect, it } from 'vitest'
import { checkText, MAX_TEXT, previewOf, sortNotes, titleOf, type Note } from './notes.ts'

const note = (id: string, text: string, updated: string): Note => ({
  id,
  text,
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date(updated),
})

describe('checkText', () => {
  it('trims the text', () => {
    expect(checkText('  Buy milk \n')).toEqual({ text: 'Buy milk' })
  })

  it('refuses empty text and text over the limit', () => {
    expect(checkText('  \n ')).toHaveProperty('error')
    expect(checkText('a'.repeat(MAX_TEXT + 1))).toHaveProperty('error')
    expect(checkText('a'.repeat(MAX_TEXT))).toEqual({ text: 'a'.repeat(MAX_TEXT) })
  })
})

describe('titleOf and previewOf', () => {
  it('uses the first line as the title and the rest as the preview', () => {
    const n = { text: 'Shopping\nMilk\nBread' }
    expect(titleOf(n)).toBe('Shopping')
    expect(previewOf(n)).toBe('Milk\nBread')
  })

  it('has no preview for a one-line note', () => {
    expect(previewOf({ text: 'Just this' })).toBe('')
  })

  it('shortens a long preview', () => {
    const preview = previewOf({ text: `Title\n${'word '.repeat(50)}` }, 20)
    expect(preview.endsWith('…')).toBe(true)
    expect(preview.length).toBeLessThanOrEqual(21)
  })
})

describe('sortNotes', () => {
  it('puts the latest change first', () => {
    const notes = [note('a', 'A', '2026-01-02'), note('b', 'B', '2026-03-01')]
    expect(sortNotes(notes).map((n) => n.id)).toEqual(['b', 'a'])
  })
})
