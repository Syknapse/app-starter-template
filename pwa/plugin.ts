// Builds the service worker (pwa/sw.js) with the list of the app's files, so all of
// them are kept on the device. Fonts only in Latin alphabets; any other is fetched when
// needed. The version changes whenever any file does (the worker's own code included),
// or the headers Hosting sends (firebase.json): the worker keeps the page with its
// headers, so a new security policy needs a new worker to reach devices.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import type { Plugin } from 'vite'

const template = new URL('./sw.js', import.meta.url)

const kept = (name: string) => !name.endsWith('.woff2') || /-latin-(ext-)?\w+-normal/.test(name)

export function serviceWorker(): Plugin {
  let publicDir = ''
  let root = ''
  return {
    name: 'service-worker',
    apply: 'build',
    enforce: 'post', // after Vite adds index.html to the bundle, so it is in the version
    configResolved(config) {
      publicDir = config.publicDir
      root = config.root
    },
    generateBundle(_, bundle) {
      const contents = new Map<string, string | Uint8Array>()
      for (const [name, item] of Object.entries(bundle))
        contents.set(name, item.type === 'chunk' ? item.code : item.source)
      if (publicDir)
        for (const file of readdirSync(publicDir, { recursive: true, withFileTypes: true }))
          if (file.isFile()) {
            const path = join(file.parentPath, file.name)
            contents.set(relative(publicDir, path).split(sep).join('/'), readFileSync(path))
          }

      const files = [...contents.keys()].filter(kept).sort()
      const hash = createHash('sha256')
      const workerCode = readFileSync(template, 'utf8')
      hash.update(workerCode) // the worker's own code
      for (const name of files) hash.update(name).update(contents.get(name)!)
      const hosting = (
        JSON.parse(readFileSync(join(root, 'firebase.json'), 'utf8')) as {
          hosting: { headers: unknown }
        }
      ).hosting
      hash.update(JSON.stringify(hosting.headers))
      const source = workerCode
        .replace("'__VERSION__'", JSON.stringify(hash.digest('hex').slice(0, 12)))
        .replace(
          '__FILES__',
          // The page itself is kept as / (sw.js), the address the app opens at.
          JSON.stringify(files.filter((name) => name !== 'index.html').map((name) => `/${name}`)),
        )
      this.emitFile({ type: 'asset', fileName: 'sw.js', source })
    },
  }
}
