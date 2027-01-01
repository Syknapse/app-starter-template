// The app's addresses, so each screen can be reopened, bookmarked and left with back.
// Any address loads the app (firebase.json, pwa/sw.js): only this file lists them.

export type Route = { note?: undefined } | { note: string } // a note's ID, or 'new'

const NOTE = /^\/notes\/([A-Za-z0-9_-]{1,128})$/

export function parseRoute(path: string): Route {
  const note = NOTE.exec(path)?.[1]
  return note ? { note } : {}
}

export function pathOf(route: Route): string {
  return route.note ? `/notes/${route.note}` : '/'
}
