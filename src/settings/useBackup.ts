// Saving the backup file: everything, as one file the owner keeps.
import { useState } from 'react'
import { backupName, backupOf } from '@/domain/backup.ts'
import type { Note } from '@/domain/notes.ts'

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

// iPhone home-screen apps can't download a file: they share it instead, to Files or
// elsewhere.
async function deliver(name: string, text: string): Promise<'saved' | 'cancelled' | 'failed'> {
  if ((navigator as { standalone?: boolean }).standalone) {
    const file = new File([text], name, { type: 'application/json' })
    if (!navigator.canShare?.({ files: [file] })) return 'failed'
    try {
      await navigator.share({ files: [file] })
      return 'saved'
    } catch (error) {
      return error instanceof DOMException && error.name === 'AbortError' ? 'cancelled' : 'failed'
    }
  }
  download(name, text)
  return 'saved'
}

/** `ready` once the server has answered, so a backup is never only this device's copy. */
export function useBackup(notes: readonly Note[], ready: boolean, app: string) {
  const [message, setMessage] = useState<string>()
  return {
    message,
    async save() {
      if (!ready) return setMessage('Waiting for the server. Try again in a moment.')
      const now = new Date()
      const name = backupName(app, now)
      const result = await deliver(name, JSON.stringify(backupOf(notes, app, now), null, 2))
      if (result === 'failed') setMessage('Couldn’t save the file. Try again.')
      else if (result === 'saved') setMessage(`Saved ${name}`)
    },
  }
}
