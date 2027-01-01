// The signed-in app: the header, the notes, and what opens over them.
import { useEffect, useState } from 'react'
import { APP_NAME } from '@/config.ts'
import { addNote, deleteNote, notesOf, parseNote, restoreNote, updateNote } from '@/data/notes.ts'
import { useCollection } from '@/data/useCollection.ts'
import { onRefused } from '@/data/writes.ts'
import { sortNotes, type Note } from '@/domain/notes.ts'
import { db, keepsDeviceCopy } from '@/firebase.ts'
import { NoteEditor } from '@/notes/NoteEditor.tsx'
import { NoteList } from '@/notes/NoteList.tsx'
import { Menu } from '@/settings/Menu.tsx'
import { useBackup } from '@/settings/useBackup.ts'
import { useUpdate } from '@/settings/useUpdate.ts'
import { IconButton } from '@/ui/IconButton.tsx'
import { MenuIcon, Plus } from '@/ui/icons.tsx'
import { Toast } from '@/ui/Toast.tsx'
import { useConfirm } from '@/ui/useConfirm.tsx'
import { useLeaveGuard } from '@/ui/useLeaveGuard.ts'
import { parseRoute, type Route } from './route.ts'
import { signOut } from './session.ts'
import { useAddress } from './useAddress.ts'
import { useUnsynced } from './useUnsynced.ts'
import './Home.css'

export function Home({ uid }: { uid: string }) {
  const notes = useCollection(notesOf(db, uid), parseNote)
  const sorted = sortNotes(notes.items)
  const [asked, setRoute] = useState<Route>(() => parseRoute(location.pathname))
  const [menuOpen, setMenuOpen] = useState(false)
  const [toast, setToast] = useState<{ text: string; undo?: Note }>()
  const [refused, setRefused] = useState(false)
  const unsynced = useUnsynced(notes.pending)
  const update = useUpdate()
  const backup = useBackup(sorted, notes.fresh, APP_NAME)
  const { ask, dialog } = useConfirm()

  useEffect(() => {
    onRefused(() => setRefused(true))
    return () => onRefused()
  }, [])

  // A browser tab keeps unsynced changes only in memory: leaving the page would lose them.
  useLeaveGuard(notes.pending && !keepsDeviceCopy)

  const found = asked.note === 'new' ? undefined : sorted.find((n) => n.id === asked.note)
  // The open note as last seen: if it's deleted on another device meanwhile, the editor
  // stays open with the typing, and saving puts it back.
  const [kept, setKept] = useState<Note>()
  if (found && found !== kept) setKept(found)
  const open = found ?? (kept && kept.id === asked.note ? kept : undefined)
  // An address for a note that isn't here (deleted, or a mistyped link): the list instead.
  const missing = notes.fresh && asked.note && asked.note !== 'new' && !open
  if (missing) setRoute({})
  const route: Route = missing ? {} : asked
  useAddress(route, setRoute)

  async function leave() {
    const question = {
      title: 'Sign out?',
      text: 'Some changes haven’t reached the server yet. Signing out now loses them.',
      yes: 'Sign out',
      danger: true,
    }
    if (!notes.pending || (await ask(question))) await signOut()
  }

  return (
    <div className="home">
      <header className="home-header">
        <h1>{APP_NAME}</h1>
        <IconButton label="Menu" onClick={() => setMenuOpen(true)}>
          <MenuIcon />
        </IconButton>
      </header>

      {refused && (
        <p className="home-banner home-banner-error" role="alert">
          A change couldn’t be saved and was undone. Check it and try again.
          <button onClick={() => setRefused(false)}>Dismiss</button>
        </p>
      )}
      {notes.error && (
        <p className="home-banner home-banner-error" role="alert">
          {notes.error}
        </p>
      )}
      {unsynced && (
        <p className="home-banner" role="status">
          {keepsDeviceCopy
            ? 'Not synced yet: your changes are kept on this device and will sync when you’re back online.'
            : 'Not synced yet: keep this page open until you’re back online, or your latest changes will be lost.'}
        </p>
      )}

      <main aria-busy={!notes.loaded}>
        {notes.loaded && <NoteList notes={sorted} onOpen={(id) => setRoute({ note: id })} />}
      </main>

      <button className="home-add" aria-label="New note" onClick={() => setRoute({ note: 'new' })}>
        <Plus />
      </button>

      {route.note === 'new' && (
        <NoteEditor onSave={(text) => addNote(db, uid, text)} onClose={() => setRoute({})} />
      )}
      {open && (
        <NoteEditor
          key={open.id}
          note={open}
          onSave={(text) =>
            found ? updateNote(db, uid, open.id, text) : restoreNote(db, uid, { ...open, text })
          }
          onDelete={() => {
            deleteNote(db, uid, open.id)
            setKept(undefined)
            setRoute({})
            setToast({ text: 'Note deleted', undo: open })
          }}
          onClose={() => setRoute({})}
        />
      )}

      {menuOpen && (
        <Menu
          app={APP_NAME}
          updateReady={update.ready}
          backupMessage={backup.message}
          onBackUp={() => void backup.save()}
          onUpdate={async () => {
            if (!update.ready) return
            const question = {
              title: 'Update now?',
              text: 'Some changes haven’t reached the server yet. Updating now loses them.',
              yes: 'Update anyway',
              danger: true,
            }
            // The installed app keeps unsynced changes through the reload; a tab doesn't.
            if (!notes.pending || keepsDeviceCopy || (await ask(question))) update.apply()
          }}
          onSignOut={() => void leave()}
          onClose={() => setMenuOpen(false)}
        />
      )}

      {toast && (
        <Toast
          key={toast.undo?.id ?? toast.text}
          text={toast.text}
          action={toast.undo && 'Undo'}
          onAction={() => {
            if (toast.undo) restoreNote(db, uid, toast.undo)
            setToast(undefined)
          }}
          onDone={() => setToast(undefined)}
        />
      )}
      {dialog}
    </div>
  )
}
