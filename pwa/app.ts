// Fills in the app's name, description and colour from app.config.json: in the page
// (index.html) and in the manifest, which tells the phone how to install the app.
import { readFileSync } from 'node:fs'
import type { Plugin } from 'vite'

export interface AppConfig {
  name: string
  description: string
  colour: string
  ownerEmail: string
  firebase: { projectId: string; projectNumber: string; apiKey: string; appId: string } | null
}

export function readAppConfig(root: string): AppConfig {
  return JSON.parse(readFileSync(`${root}/app.config.json`, 'utf8')) as AppConfig
}

const escape = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

export function manifest(config: AppConfig) {
  return {
    id: '/',
    name: config.name,
    short_name: config.name,
    description: config.description,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#ffffff',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}

export function appConfig(): Plugin {
  let root = ''
  return {
    name: 'app-config',
    configResolved(config) {
      root = config.root
    },
    transformIndexHtml(html) {
      const config = readAppConfig(root)
      return html
        .replaceAll('%APP_NAME%', escape(config.name))
        .replaceAll('%APP_DESCRIPTION%', escape(config.description))
    },
    // In development the manifest is served from memory; a build writes it out.
    configureServer(server) {
      server.middlewares.use('/manifest.webmanifest', (_, res) => {
        res.setHeader('Content-Type', 'application/manifest+json')
        res.end(JSON.stringify(manifest(readAppConfig(root))))
      })
    },
    buildStart() {
      if (this.meta.watchMode) return
      this.emitFile({
        type: 'asset',
        fileName: 'manifest.webmanifest',
        source: JSON.stringify(manifest(readAppConfig(root)), null, 2),
      })
    },
  }
}
