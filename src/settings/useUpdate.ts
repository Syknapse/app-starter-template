// New versions of the app. The browser checks for one each time the app starts; coming
// back to the app checks again if the last check was over a day ago. A new version
// downloads in the background and waits; the menu's Update button switches to it.
// Never automatic: the person chooses when, so nothing they're doing is interrupted.
import { useEffect, useRef, useState } from 'react'
import { reloadWithoutAsking } from '@/ui/useLeaveGuard.ts'

const LAST_CHECK = 'app-update-check'
// The version this page loaded with.
const startedOn = typeof navigator === 'undefined' ? null : navigator.serviceWorker?.controller
const DAY_MS = 86_400_000

/** Whether to ask the server again: never asked, over a day ago, or a clock set back. */
export function checkDue(last: number | null, now: number): boolean {
  return last === null || now - last >= DAY_MS || now < last
}

function readLastCheck(): number | null {
  try {
    const saved = Number(localStorage.getItem(LAST_CHECK))
    return saved > 0 ? saved : null
  } catch {
    return null
  }
}

function noteCheck(now: number) {
  try {
    localStorage.setItem(LAST_CHECK, String(now))
  } catch {
    // storage blocked: it checks again on the next return
  }
}

/** `ready` once a new version has downloaded; `apply` reloads into it. */
export function useUpdate() {
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null)
  // The worker on offer now, for apply after a question: the render's may be stale.
  const offered = useRef<ServiceWorker | null>(null)

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return
    const sw = navigator.serviceWorker
    let registration: ServiceWorkerRegistration | undefined
    let stopped = false
    // Only a worker that replaces one is an update: the first install isn't. The offer
    // ends once that worker stops waiting, e.g. another window updated.
    const offer = (worker: ServiceWorker | null) => {
      if (stopped || !worker || !sw.controller) return
      offered.current = worker
      setWaiting(worker)
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' || offered.current !== worker) return
        offered.current = null
        setWaiting(null)
      })
    }
    const whenInstalled = (worker: ServiceWorker | null) => {
      if (worker?.state === 'installed') return offer(worker)
      const installed = () => {
        if (worker?.state !== 'installed') return
        worker.removeEventListener('statechange', installed)
        offer(worker)
      }
      worker?.addEventListener('statechange', installed)
    }
    void sw.ready.then((found) => {
      registration = found
      offer(found.waiting)
      if (found.installing) whenInstalled(found.installing)
      found.addEventListener('updatefound', () => whenInstalled(found.installing))
    })
    noteCheck(Date.now()) // starting the app is a check

    const back = () => {
      const now = Date.now()
      if (document.visibilityState !== 'visible' || !registration) return
      if (!checkDue(readLastCheck(), now)) return
      registration
        .update()
        .then(() => noteCheck(now))
        .catch(() => {}) // offline: next time
    }
    document.addEventListener('visibilitychange', back)
    return () => {
      stopped = true
      document.removeEventListener('visibilitychange', back)
    }
  }, [])

  return {
    ready: waiting !== null,
    /** The user has agreed to reload (asked first if anything would be lost). */
    apply() {
      const sw = navigator.serviceWorker
      const worker = offered.current
      if (worker?.state === 'installed') {
        // Only this worker taking over: if a newer one replaces it, a later switch made
        // in another window doesn't reload this page unasked.
        const reload = () => {
          if (sw.controller !== worker) return
          sw.removeEventListener('controllerchange', reload)
          reloadWithoutAsking()
        }
        sw.addEventListener('controllerchange', reload)
        worker.postMessage('update')
      } else if (sw.controller && sw.controller !== startedOn) {
        reloadWithoutAsking() // another window already switched to the new version
      } else {
        // Another window is switching, and the switch hasn't reached this page yet:
        // reload once it does.
        const reload = () => {
          if (!sw.controller || sw.controller === startedOn) return
          sw.removeEventListener('controllerchange', reload)
          reloadWithoutAsking()
        }
        sw.addEventListener('controllerchange', reload)
      }
    },
  }
}
