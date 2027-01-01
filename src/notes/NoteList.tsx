// The list of notes, newest change first. Tapping one opens it.
import { previewOf, titleOf, type Note } from '@/domain/notes.ts'
import './NoteList.css'

export function NoteList({ notes, onOpen }: { notes: Note[]; onOpen: (id: string) => void }) {
  if (notes.length === 0)
    return (
      <div className="note-list-empty">
        <p>No notes yet.</p>
        <p className="note-list-hint">Tap + to write your first one.</p>
      </div>
    )
  return (
    <ul className="note-list">
      {notes.map((note) => (
        <li key={note.id}>
          <button className="note-list-item" onClick={() => onOpen(note.id)}>
            <span className="note-list-title">{titleOf(note)}</span>
            {previewOf(note) && <span className="note-list-preview">{previewOf(note)}</span>}
          </button>
        </li>
      ))}
    </ul>
  )
}
