// What a note is, and the rules for one. Pure logic: no Firebase, no screens, so it is
// easy to test. The limits match firestore.rules.

export const MAX_TEXT = 10_000

export interface Note {
  id: string
  text: string
  createdAt: Date
  updatedAt: Date
}

/** The text as it will be saved, or an error message for the person. */
export function checkText(text: string): { text: string } | { error: string } {
  const trimmed = text.trim()
  if (!trimmed) return { error: 'Write something first.' }
  if (trimmed.length > MAX_TEXT) return { error: `Keep it under ${MAX_TEXT} characters.` }
  return { text: trimmed }
}

/** The first line, shown as the note's title in the list. */
export function titleOf(note: Pick<Note, 'text'>): string {
  return note.text.split('\n', 1)[0]!.trim()
}

/** The rest, as a short preview. */
export function previewOf(note: Pick<Note, 'text'>, length = 120): string {
  const rest = note.text.slice(note.text.indexOf('\n') + 1).trim()
  if (rest === note.text.trim()) return ''
  return rest.length > length ? `${rest.slice(0, length).trimEnd()}…` : rest
}

/** Newest change first. */
export function sortNotes(notes: readonly Note[]): Note[] {
  return [...notes].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
}
