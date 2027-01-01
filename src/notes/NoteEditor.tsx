// Writing a new note or changing one. Closing with changes asks first.
import { useState } from 'react'
import { checkText, MAX_TEXT, type Note } from '@/domain/notes.ts'
import { Button } from '@/ui/Button.tsx'
import { Sheet } from '@/ui/Sheet.tsx'
import { DISCARD, useConfirm } from '@/ui/useConfirm.tsx'
import { useLeaveGuard } from '@/ui/useLeaveGuard.ts'
import './NoteEditor.css'

export function NoteEditor({
  note,
  onSave,
  onDelete,
  onClose,
}: {
  /** The note to change; none for a new one. */
  note?: Note
  onSave: (text: string) => void
  onDelete?: () => void
  onClose: () => void
}) {
  const [text, setText] = useState(note?.text ?? '')
  const [error, setError] = useState<string>()
  const { ask, dialog } = useConfirm()
  const changed = text !== (note?.text ?? '')
  useLeaveGuard(changed)

  async function close() {
    if (!changed || (await ask(DISCARD))) onClose()
  }

  function save() {
    const checked = checkText(text)
    if ('error' in checked) return setError(checked.error)
    if (checked.text !== note?.text) onSave(checked.text)
    onClose()
  }

  async function remove() {
    const yes = await ask({ title: 'Delete this note?', yes: 'Delete', danger: true })
    if (yes) onDelete?.()
  }

  return (
    <Sheet label={note ? 'Note' : 'New note'} onClose={() => void close()} guarded>
      <form
        className="note-editor"
        onSubmit={(event) => {
          event.preventDefault()
          save()
        }}
      >
        <label className="visually-hidden" htmlFor="note-text">
          Note
        </label>
        <textarea
          id="note-text"
          data-autofocus
          value={text}
          maxLength={MAX_TEXT}
          placeholder="Write something…"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'note-error' : undefined}
          onChange={(event) => {
            setText(event.target.value)
            setError(undefined)
          }}
        />
        {error && (
          <p id="note-error" className="note-editor-error" role="alert">
            {error}
          </p>
        )}
        <div className="note-editor-actions">
          {onDelete && (
            <Button danger onClick={() => void remove()}>
              Delete
            </Button>
          )}
          <span className="note-editor-space" />
          <Button onClick={() => void close()}>Cancel</Button>
          <Button variant="primary" type="submit">
            Save
          </Button>
        </div>
      </form>
      {dialog}
    </Sheet>
  )
}
