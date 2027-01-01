// Whether changes have waited a while for the server, e.g. offline. A normal save is
// confirmed well within the wait, so the marker doesn't flash on every save.
import { useEffect, useState } from 'react'

const UNSYNCED_AFTER_MS = 2000

export function useUnsynced(pending: boolean): boolean {
  const [late, setLate] = useState(false)
  useEffect(() => {
    if (!pending) return
    const timer = setTimeout(() => setLate(true), UNSYNCED_AFTER_MS)
    return () => {
      clearTimeout(timer)
      setLate(false)
    }
  }, [pending])
  return pending && late
}
