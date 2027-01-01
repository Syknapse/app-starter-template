// The app's addresses, so each screen can be reopened, bookmarked and left with back.
// Must match the addresses in firebase.json (rewrites) and pwa/sw.js (APP_PATH).

export type Route = { note?: undefined } | { note: string } // a note's ID, or 'new'

const NOTE = /^\/notes\/([A-Za-z0-9_-]{1,128})$/

export function parseRoute(path: string): Route {
  const note = NOTE.exec(path)?.[1]
  return note ? { note } : {}
}

export function pathOf(route: Route): string {
  return route.note ? `/notes/${route.note}` : '/'
}
