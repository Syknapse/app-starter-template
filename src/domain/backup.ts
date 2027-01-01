// The owner's data as one file they can keep: everything, in a plain format (JSON) any
// tool can open. Pure logic: the menu saves the file (src/settings/useBackup.ts).
import type { Note } from './notes.ts'

export const BACKUP_FORMAT = 1

export function backupOf(notes: readonly Note[], app: string, now = new Date()) {
  return {
    app,
    format: BACKUP_FORMAT,
    savedAt: now.toISOString(),
    notes: notes.map((n) => ({
      id: n.id,
      text: n.text,
      createdAt: n.createdAt.toISOString(),
      updatedAt: n.updatedAt.toISOString(),
    })),
  }
}

/** A file name that sorts by date, e.g. my-app-2026-12-31.json. */
export function backupName(app: string, now = new Date()): string {
  const slug =
    app
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'app'
  const day = now.toISOString().slice(0, 10)
  return `${slug}-${day}.json`
}
