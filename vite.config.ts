import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { appConfig } from './pwa/app.ts'
import { serviceWorker } from './pwa/plugin.ts'

interface Hosting {
  headers: { source: string; headers: { key: string; value: string }[] }[]
}

// The headers Firebase Hosting sends with every page (firebase.json), sent by the
// preview server too, so the e2e tests run under the real content security policy.
// In test mode it also lets the app reach the emulators.
function hostingHeaders(mode: string): Record<string, string> {
  const hosting = (
    JSON.parse(
      readFileSync(fileURLToPath(new URL('./firebase.json', import.meta.url)), 'utf8'),
    ) as { hosting: Hosting }
  ).hosting
  const all = hosting.headers.find((h) => h.source === '**')?.headers ?? []
  const headers = Object.fromEntries(all.map(({ key, value }) => [key, value]))
  if (mode === 'test') {
    const emulators = 'http://localhost:8080 http://localhost:9099'
    headers['Content-Security-Policy'] = headers['Content-Security-Policy']!.replace(
      'connect-src',
      `connect-src ${emulators}`,
    ).replace("frame-src 'self'", `frame-src 'self' ${emulators}`)
  }
  return headers
}

const { version } = JSON.parse(
  readFileSync(fileURLToPath(new URL('./package.json', import.meta.url)), 'utf8'),
) as { version: string }

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), appConfig(), serviceWorker()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  define: { __APP_VERSION__: JSON.stringify(version) },
  preview: { headers: hostingHeaders(mode) },
}))
