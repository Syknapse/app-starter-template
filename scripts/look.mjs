// Quick visual check for agents: open a page like a phone, save a screenshot, and list
// console messages, page errors, failed requests and any request outside localhost.
// Requests outside localhost are blocked, not just listed, so the page can only reach
// the local app and emulators.
// Usage: node scripts/look.mjs [url] [screenshot path]   (start the app first: npm run dev)
import { existsSync } from 'node:fs'
import { chromium, devices } from '@playwright/test'

const [url = 'http://localhost:5173', out = 'look.png'] = process.argv.slice(2)
// Claude's cloud sessions: their own Chromium, whatever the Playwright version.
const cloud = '/opt/pw-browsers/chromium'
const browser = await chromium.launch({ executablePath: existsSync(cloud) ? cloud : undefined })
const context = await browser.newContext({ ...devices['Pixel 7'] })
const page = await context.newPage()
const log = []
page.on('console', (m) => log.push(`console.${m.type()}: ${m.text()}`))
page.on('pageerror', (e) => log.push(`page error: ${e.message}`))
page.on('requestfailed', (r) => log.push(`request failed: ${r.url()} (${r.failure()?.errorText})`))
await context.route('**', (route) => {
  const { protocol, hostname } = new URL(route.request().url())
  if (protocol === 'data:' || protocol === 'blob:' || hostname === 'localhost')
    return route.continue()
  log.push(`outside request (blocked): ${route.request().url()}`)
  return route.abort('blockedbyclient')
})
await page.goto(url, { waitUntil: 'networkidle' })
await page.screenshot({ path: out, fullPage: true })
console.log(log.length ? log.join('\n') : 'No console messages, errors or outside requests.')
console.log(`Screenshot: ${out}`)
await browser.close()
