import { describe, expect, it } from 'vitest'
import { backupName, backupOf, BACKUP_FORMAT } from './backup.ts'

describe('backupOf', () => {
  it('keeps every note, with its dates', () => {
    const at = new Date('2026-05-01T10:00:00Z')
    const backup = backupOf(
      [{ id: 'n1', text: 'Hello', createdAt: at, updatedAt: at }],
      'My App',
      at,
    )
    expect(backup).toEqual({
      app: 'My App',
      format: BACKUP_FORMAT,
      savedAt: '2026-05-01T10:00:00.000Z',
      notes: [
        {
          id: 'n1',
          text: 'Hello',
          createdAt: '2026-05-01T10:00:00.000Z',
          updatedAt: '2026-05-01T10:00:00.000Z',
        },
      ],
    })
  })
})

describe('backupName', () => {
  it('names the file after the app and the day', () => {
    expect(backupName('My App!', new Date('2026-05-01T10:00:00Z'))).toBe('my-app-2026-05-01.json')
    expect(backupName('???', new Date('2026-05-01T10:00:00Z'))).toBe('app-2026-05-01.json')
  })
})
