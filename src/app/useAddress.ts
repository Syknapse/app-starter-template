// Keeps the address in step with the screen, and the back button with what's open: back
// closes an open note first. A few lines of our own instead of a routing library.
import { useEffect, useEffectEvent, useRef } from 'react'
import { closeTopSheet, hasOpenSheet } from '@/ui/sheets.ts'
import { parseRoute, pathOf, type Route } from './route.ts'

/** Marks a history entry the app added for an opened note, so closing it goes back. */
const OPENED = { opened: true }
const wasOpened = () => (history.state as typeof OPENED | null)?.opened === true

/**
 * `current` is what the screen shows. `show` is called when back or forward moves to
 * another address while nothing is open.
 */
export function useAddress(current: Route, show: (route: Route) => void) {
  const path = pathOf(current)
  const shown = useRef(path)
  const showRoute = useEffectEvent(show)

  useEffect(() => {
    if (path !== location.pathname) {
      if (current.note) history.pushState(OPENED, '', path)
      else if (wasOpened())
        history.back() // closing what we opened: back won't reopen it
      else history.replaceState(null, '', path)
    }
    shown.current = path
  }, [path, current.note])

  useEffect(() => {
    const pop = () => {
      if (location.pathname === shown.current) return
      if (hasOpenSheet()) {
        // Something is open: return to its address, then close it as Escape would (a form
        // with changes asks first; closing it goes back again).
        history.pushState(OPENED, '', shown.current)
        closeTopSheet()
        return
      }
      shown.current = location.pathname
      showRoute(parseRoute(location.pathname))
    }
    window.addEventListener('popstate', pop)
    return () => window.removeEventListener('popstate', pop)
  }, [])
}
