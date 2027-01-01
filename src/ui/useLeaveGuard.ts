// While something would be lost, reloading or closing the page asks first.
import { useEffect } from 'react'

// Set once the user has already agreed to leave (an update they confirmed), so the
// browser doesn't ask a second time.
let agreed = false

/** Reloads without the browser's own question; asks again if the reload is stopped. */
export function reloadWithoutAsking() {
  agreed = true
  location.reload()
  setTimeout(() => {
    agreed = false
  })
}

export function useLeaveGuard(active: boolean) {
  useEffect(() => {
    if (!active) return
    const ask = (event: BeforeUnloadEvent) => {
      if (agreed) return
      event.preventDefault()
      event.returnValue = '' // older browsers
    }
    window.addEventListener('beforeunload', ask)
    return () => window.removeEventListener('beforeunload', ask)
  }, [active])
}
