// Makes the app's icons in public/icons: the first letter of its name on its colour,
// both from app.config.json.
//   npm run icons
// Run it after changing the name or the colour, and commit the files. Uses the Chromium
// that comes with Playwright to draw them.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const config = JSON.parse(readFileSync('app.config.json', 'utf8')) as {
  name: string
  colour: string
}
const letter = [...config.name.trim()][0]?.toUpperCase() ?? 'A'
const escape = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

/** The icon as SVG. `scale` shrinks the letter, for icons the phone crops to its shape. */
function svg(size: number, { rounded = true, scale = 1 } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">
<rect width="100" height="100" rx="${rounded ? 22 : 0}" fill="${escape(config.colour)}"/>
<text x="50" y="50" dy="0.35em" text-anchor="middle" font-family="system-ui, sans-serif"
  font-weight="700" font-size="${56 * scale}" fill="#ffffff">${escape(letter)}</text>
</svg>`
}

const icons = [
  { file: 'icon-192.png', size: 192, svg: svg(192) },
  { file: 'icon-512.png', size: 512, svg: svg(512) },
  { file: 'maskable-512.png', size: 512, svg: svg(512, { rounded: false, scale: 0.8 }) },
  { file: 'apple-touch-icon.png', size: 180, svg: svg(180, { rounded: false }) },
]

// Claude's cloud sessions: their own Chromium, whatever the Playwright version.
const cloud = '/opt/pw-browsers/chromium'
const browser = await chromium.launch({ executablePath: existsSync(cloud) ? cloud : undefined })
const page = await browser.newPage()
for (const icon of icons) {
  await page.setViewportSize({ width: icon.size, height: icon.size })
  await page.setContent(`<body style="margin:0">${icon.svg}</body>`)
  const png = await page.locator('svg').screenshot({ omitBackground: true })
  writeFileSync(`public/icons/${icon.file}`, png)
}
await browser.close()
console.log(`Icons made for ${config.name}, letter ${letter}.`)
