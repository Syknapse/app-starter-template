// The only code that reads and writes notes in Firestore. Screens call these; they
// never touch Firestore themselves.
//
// Writes return at once: offline, the change is kept on the device and sent when back
// online. `saved` settles when the server has it. If the server refuses a write, the
// change is undone on the device and the refusal goes to onRefused (src/data/writes.ts).
import {
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type DocumentData,
  type Firestore,
} from 'firebase/firestore'
import type { Note } from '@/domain/notes.ts'
import { settle, type Write } from './writes.ts'

export const notesOf = (db: Firestore, uid: string) => collection(db, 'users', uid, 'notes')

/** A note as stored, or null if it isn't one (it is then skipped, never shown broken). */
export function parseNote(id: string, data: DocumentData): Note | null {
  if (typeof data.text !== 'string') return null
  // Just written on this device: the server hasn't set the time yet.
  const now = new Date()
  const time = (value: unknown) => (value instanceof Timestamp ? value.toDate() : now)
  return { id, text: data.text, createdAt: time(data.createdAt), updatedAt: time(data.updatedAt) }
}

export function addNote(db: Firestore, uid: string, text: string): Write {
  const ref = doc(notesOf(db, uid))
  const write = setDoc(ref, { text, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
  return { id: ref.id, saved: settle(write, { action: 'add', id: ref.id }) }
}

export function updateNote(db: Firestore, uid: string, id: string, text: string): Write {
  const write = updateDoc(doc(notesOf(db, uid), id), { text, updatedAt: serverTimestamp() })
  return { id, saved: settle(write, { action: 'edit', id }) }
}

export function deleteNote(db: Firestore, uid: string, id: string): Write {
  const write = deleteDoc(doc(notesOf(db, uid), id))
  return { id, saved: settle(write, { action: 'delete', id }) }
}

/** Puts a deleted note back as it was (Undo). */
export function restoreNote(db: Firestore, uid: string, note: Note): Write {
  const write = setDoc(doc(notesOf(db, uid), note.id), {
    text: note.text,
    createdAt: Timestamp.fromDate(note.createdAt),
    updatedAt: serverTimestamp(),
  })
  return { id: note.id, saved: settle(write, { action: 'restore', id: note.id }) }
}
