// One of the owner's collections, kept up to date as it changes, on this device or
// another. Offline, it shows what the device holds, changes made meanwhile included.
import { useEffect, useState } from 'react'
import { onSnapshot, type CollectionReference, type DocumentData } from 'firebase/firestore'

export interface Synced<T> {
  items: T[]
  /** The first answer has come, from the device or the server. */
  loaded: boolean
  /** The server has answered: nothing is missing (e.g. before a backup). */
  fresh: boolean
  /** Changes on this device not yet confirmed by the server. */
  pending: boolean
  /** A problem reading, as a message for the person. */
  error?: string
}

export function useCollection<T>(
  ref: CollectionReference,
  parse: (id: string, data: DocumentData) => T | null,
): Synced<T> {
  const [state, setState] = useState<Synced<T>>({
    items: [],
    loaded: false,
    fresh: false,
    pending: false,
  })
  const path = ref.path
  useEffect(() => {
    return onSnapshot(
      ref,
      { includeMetadataChanges: true },
      (snapshot) => {
        const items = snapshot.docs
          .map((d) => parse(d.id, d.data({ serverTimestamps: 'estimate' })))
          .filter((item): item is T => item !== null)
        setState({
          items,
          loaded: true,
          fresh: !snapshot.metadata.fromCache,
          pending: snapshot.metadata.hasPendingWrites,
        })
      },
      (error) => {
        console.error(error)
        setState((s) => ({ ...s, error: 'Couldn’t load your data. Try reopening the app.' }))
      },
    )
    // The path names the collection; the ref object changes on every render.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [path, parse])
  return state
}
