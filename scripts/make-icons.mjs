// Draws every app's Home Screen icons and writes its manifest, from its badge
// and accent (app/utils/family.ts, motifs.ts), into public/cheese/<app>/:
//   node scripts/make-icons.mjs
// Run it after changing a motif or an accent, or adding an app; commit what it
// writes. test/icons.test.ts fails while they are out of step.
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import { ADMIN, FAMILY } from '../app/utils/family.ts'
import { iconSvg, manifest } from '../app/utils/icons.ts'

const browser = await chromium.launch()
for (const app of [...FAMILY, ADMIN]) {
  const dir = fileURLToPath(new URL(`../public/cheese/${app.app}/`, import.meta.url))
  mkdirSync(dir, { recursive: true })
  const svg = iconSvg(app)
  writeFileSync(`${dir}icon.svg`, `${svg}\n`)
  writeFileSync(`${dir}manifest.webmanifest`, `${JSON.stringify(manifest(app), null, 2)}\n`)
  for (const size of [180, 192, 512]) {
    const page = await browser.newPage({ viewport: { width: size, height: size } })
    await page.setContent(`<style>body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`)
    await page.screenshot({ path: `${dir}icon-${size}.png` })
    await page.close()
  }
}
await browser.close()
