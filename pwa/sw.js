// The service worker: keeps the app itself on the device, so the installed app opens
// without signal. It never stores data, only the app's own files, and handles only
// requests to the app's own address: Firebase's go straight to the network.
//
// The build fills in VERSION and FILES (pwa/plugin.ts). A new version installs in the
// background and takes over the next time the app opens from closed, or at once when
// the menu's Update button asks (src/settings/useUpdate.ts).

const VERSION = '__VERSION__'
const FILES = __FILES__
const CACHE = `app-${VERSION}`
// The app's addresses (src/app/route.ts); any other page goes to the network, as on Hosting.
const APP_PATH = /^\/(?:notes\/[\w-]{1,128})?$/

self.addEventListener('install', (event) => {
  // cache: 'reload' skips the browser's own cache, which may still hold the last
  // version's page, pointing at files this version no longer has.
  const requests = ['/', ...FILES].map((url) => new Request(url, { cache: 'reload' }))
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(requests)))
})

// The menu's Update button: this waiting version takes over now, and the page reloads.
self.addEventListener('message', (event) => {
  if (event.data === 'update') self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))),
      ),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  const url = new URL(request.url)
  // /__/ is Firebase Hosting's own (the sign-in handler among them): never from here.
  if (request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/__/'))
    return
  if (request.mode === 'navigate' && !APP_PATH.test(url.pathname)) return
  const key = request.mode === 'navigate' ? '/' : request
  // ignoreVary: the app's modules are fetched with an Origin header that kept files lack.
  event.respondWith(
    caches
      .open(CACHE)
      .then((cache) => cache.match(key, { ignoreVary: true }))
      .then((cached) => cached ?? fetch(request)),
  )
})
