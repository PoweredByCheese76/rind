// The design system in a real browser: the playground, built as an app is
// (the server's first page, hashed files), then used.
import { execFileSync, spawn, type ChildProcess } from 'node:child_process'
import { createServer } from 'node:net'
import { fileURLToPath } from 'node:url'
import { chromium, type Browser, type BrowserContextOptions, type Page } from 'playwright-core'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

const root = fileURLToPath(new URL('..', import.meta.url))
let server: ChildProcess
let browser: Browser
let base = ''

const freePort = () => new Promise<number>((done) => {
  const s = createServer().listen(0, '127.0.0.1', () => {
    const { port } = s.address() as { port: number }
    s.close(() => done(port))
  })
})

beforeAll(async () => {
  // Not vitest's NODE_ENV=test: the build an app ships.
  const env = { ...process.env, NODE_ENV: 'production', VITEST: undefined }
  execFileSync('pnpm', ['exec', 'nuxt', 'build', '.playground'], { cwd: root, env, stdio: 'pipe' })
  const port = await freePort()
  base = `http://127.0.0.1:${port}`
  server = spawn('node', ['.playground/.output/server/index.mjs'], { cwd: root, env: { ...env, PORT: String(port), HOST: '127.0.0.1' }, stdio: 'ignore' })
  await vi.waitFor(async () => expect((await fetch(base)).status).toBe(200), { timeout: 20_000, interval: 100 })
  browser = await chromium.launch()
}, 180_000)
afterAll(async () => {
  await browser?.close()
  server?.kill()
})

/** The playground in a page of its own, hydrated, with the family's other sites answered here. */
async function open(options: BrowserContextOptions = {}, cookies: Record<string, string> = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...options })
  await context.addCookies(Object.entries(cookies).map(([name, value]) => ({ name, value, url: base })))
  await context.route(url => url.hostname.endsWith('poweredbycheese.com'), route => route.fulfill({
    json: route.request().url().endsWith('/api/whoami') ? { admin: false } : [],
    headers: { 'access-control-allow-origin': base, 'access-control-allow-credentials': 'true' },
  }))
  const page = await context.newPage()
  const problems: string[] = []
  page.on('console', m => ['error', 'warning'].includes(m.type()) && problems.push(m.text()))
  page.on('pageerror', e => problems.push(e.message))
  await page.goto(base)
  await page.waitForFunction(() => (document.querySelector('#__nuxt') as unknown as { __vue_app__?: unknown }).__vue_app__)
  return { page, problems }
}

describe('the design system in the page', () => {
  it('is in the server\'s first page, with the font it preloads', async () => {
    const html = await (await fetch(base)).text()
    expect(html).toMatch(/<html[^>]*class="[^"]*cheese-app cheese-app-auto/)
    const font = html.match(/<link rel="preload"[^>]*href="([^"]+\.woff2)"/)![1]!
    const res = await fetch(new URL(font, base))
    expect([res.status, res.headers.get('content-type')]).toEqual([200, 'font/woff2'])
  })

  for (const [scheme, page0, ink] of [['light', 'rgb(251, 250, 247)', 'rgb(31, 29, 24)'], ['dark', 'rgb(20, 20, 19)', 'rgb(238, 234, 224)']] as const) {
    it(`is ${scheme} with a ${scheme} system, and cleanly`, async () => {
      const { page, problems } = await open({ colorScheme: scheme })
      const read = (s: string, p: string) => page.locator(s).first().evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), p)
      expect(await read('body', 'background-color')).toBe(page0)
      expect(await read('h1', 'color')).toBe(ink)
      expect(await page.evaluate(() => document.fonts.load('600 18px Fraunces').then(f => f.length))).toBe(1)
      expect(problems).toEqual([])
    })
  }

  it('follows the app\'s own light or dark choice over the system\'s', async () => {
    const { page } = await open({ colorScheme: 'dark' }, { 'cheese-theme': 'light' })
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(251, 250, 247)')
  })

  it('gives controls 40px, 32px when compact and 44px on touch', async () => {
    const height = async (options: BrowserContextOptions, compact = false) => {
      const { page } = await open(options)
      if (compact) {
        await page.getByRole('button', { name: 'Compact' }).click()
        await page.locator('html.cheese-compact').waitFor()
      }
      return page.getByRole('button', { name: 'Add an item' }).evaluate(el => el.getBoundingClientRect().height)
    }
    expect(await height({})).toBe(40)
    expect(await height({}, true)).toBe(32)
    expect(await height({ hasTouch: true, isMobile: true }, true)).toBe(44)
  })

  it('tells the browser to colour its bars as the page is, whoever chose', async () => {
    const colours = (page: Page) => page.locator('meta[name="theme-color"]').evaluateAll(els => els.map(e => (e as HTMLMetaElement).content))
    const html = await (await fetch(base)).text()
    expect([...html.matchAll(/<meta name="theme-color"[^>]*content="([^"]+)"/g)].map(m => m[1])).toEqual(['#ffffff', '#1c1b19'])
    const { page } = await open({ colorScheme: 'light' }, { 'cheese-theme': 'dark' })
    await expect.poll(() => colours(page)).toEqual(['#1c1b19'])
    const other = await open({ colorScheme: 'dark' })
    await expect.poll(() => colours(other.page)).toEqual(['#1c1b19'])
  })

  it('has one mark, the app\'s own, that opens the apps', async () => {
    const { page } = await open()
    const marks = page.locator('.cheese-topbar .cheese-badge, .cheese-topbar .cheese-mark')
    expect(await marks.count()).toBe(1)
    await page.getByRole('button', { name: 'Powered by Cheese: home and apps' }).locator('.cheese-badge').click()
    await page.getByRole('link', { name: 'Homefile' }).last().waitFor()
  })

  it('makes the sections a tab bar at the foot of a phone, and leaves room for it', async () => {
    const { page } = await open({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true })
    const nav = page.getByRole('navigation', { name: 'Homefile sections' })
    const box = (await nav.boundingBox())!
    expect([box.x, box.width, Math.round(box.y + box.height)]).toEqual([0, 390, 800])
    for (const a of await nav.getByRole('link').all()) {
      const size = (await a.boundingBox())!
      expect(Math.min(size.width, size.height)).toBeGreaterThanOrEqual(44)
      expect(await a.locator('svg').isVisible()).toBe(true)
    }
    expect(await page.evaluate(() => Number.parseFloat(getComputedStyle(document.body).paddingBottom))).toBeGreaterThanOrEqual(box.height)
    // On a wider screen they are plain words in the bar.
    const wide = await open()
    expect(await wide.page.getByRole('navigation', { name: 'Homefile sections' }).locator('svg').first().isVisible()).toBe(false)
    expect(await wide.page.evaluate(() => getComputedStyle(document.body).paddingBottom)).toBe('0px')
  })

  it('can go on a phone\'s Home Screen, with the app\'s own icon and name', async () => {
    const html = await (await fetch(base)).text()
    expect(html).toContain('<title>Overview · Homefile</title>')
    const href = html.match(/rel="manifest"[^>]*href="([^"]+)"|href="([^"]+)"[^>]*rel="manifest"/)!.slice(1).find(Boolean)!
    const manifest = await (await fetch(new URL(href, base))).json() as { name: string, icons: { src: string }[] }
    expect(manifest.name).toBe('Homefile')
    for (const src of [...manifest.icons.map(i => i.src), '/cheese/homefile/icon-180.png']) {
      const res = await fetch(new URL(src, base))
      expect([res.status, res.headers.get('content-type')]).toEqual([200, 'image/png'])
    }
  })

  it('never scrolls sideways on a phone', async () => {
    const { page } = await open({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true })
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  })
})

describe('using it', () => {
  it('goes to search on "/" and lists the keys on "?", except while typing', async () => {
    const { page } = await open()
    await page.keyboard.press('/')
    const search = page.locator('[data-cheese-search]')
    expect(await search.evaluate(el => el === document.activeElement)).toBe(true)
    await page.keyboard.type('?/')
    expect(await search.inputValue()).toContain('?/')
    await search.blur()
    await page.keyboard.press('?')
    const keys = page.getByRole('dialog', { name: 'Keyboard shortcuts' })
    await keys.getByText('Add an item').waitFor()
    await page.keyboard.press('Escape')
    await keys.waitFor({ state: 'hidden' })
  })

  it('stops a loading link, as it does a loading button', async () => {
    const { page } = await open()
    for (const name of ['Opening', 'Going']) {
      const link = page.getByRole('link', { name })
      expect(await link.getAttribute('aria-disabled')).toBe('true')
      await link.click({ force: true })
      await link.press('Enter')
    }
    expect(new URL(page.url()).hash).toBe('')
  })

  it('leaves room in the bar on a phone for the letters below the line', async () => {
    const { page } = await open({ viewport: { width: 390, height: 800 } })
    const [line, size] = await page.locator('.ch-brand span').last().evaluate((e) => {
      const s = getComputedStyle(e)
      return [Number.parseFloat(s.lineHeight), Number.parseFloat(s.fontSize)]
    })
    expect(line! / size!).toBeGreaterThanOrEqual(1.3)
  })

  it('keeps the large avatar large', async () => {
    const { page } = await open()
    await page.locator('.cheese-account-menu > button').click()
    expect((await page.locator('.ch-avatar.ch-big').boundingBox())!.width).toBe(40)
  })

  it('keeps the account menu to its rows: App Settings, Cheese Settings, Profile, Help, Buy me a coffee, Sign out', async () => {
    const { page } = await open()
    await page.locator('.cheese-account-menu > button').click()
    const rows = page.locator('.cheese-popover-panel .ch-row')
    await rows.first().waitFor()
    expect((await rows.allInnerTexts()).map(t => t.split('\n')[0])).toEqual(['App Settings', 'Cheese Settings', 'Profile', 'Help', 'Buy me a coffee', 'Sign out'])
    expect(await page.getByRole('link', { name: 'Buy me a coffee (opens in a new tab)' }).getAttribute('target')).toBe('_blank')
    // Every row has its icon.
    expect(await page.locator('.cheese-popover-panel .ch-row > svg.ch-ico').count()).toBe(await rows.count())
    expect(await page.getByRole('link', { name: 'Cheese Settings' }).getAttribute('href')).toBe('https://poweredbycheese.com/account')
    expect(await page.getByRole('link', { name: 'Profile' }).getAttribute('href')).toBe('https://auth.poweredbycheese.com/ui/profile')
    expect(await page.getByRole('link', { name: 'Help' }).getAttribute('href')).toBe('https://poweredbycheese.com/help#homefile')
  })

  it('opens App Settings over the page, as Chartbench does: sections on the left, Escape or outside closes', async () => {
    const { page, problems } = await open()
    await page.locator('.cheese-account-menu > button').click()
    await page.getByRole('button', { name: 'App Settings' }).click()
    const panel = page.getByRole('dialog', { name: 'Homefile settings' })
    await panel.waitFor()
    // The first section shows, and the URL says so; the page underneath is still there.
    expect(await panel.getByRole('navigation').getByRole('button').allInnerTexts()).toEqual(['General', 'Alerts', 'Household', 'Members', 'Your data'])
    expect(new URL(page.url()).searchParams.get('settings')).toBe('general')
    await panel.getByLabel('Default room').waitFor()
    await panel.getByRole('button', { name: 'Alerts' }).click()
    await panel.getByLabel('Remind me about').waitFor()
    expect(new URL(page.url()).searchParams.get('settings')).toBe('alerts')
    await page.keyboard.press('Escape')
    await panel.waitFor({ state: 'hidden' })
    expect(new URL(page.url()).searchParams.get('settings')).toBeNull()
    await page.getByRole('heading', { name: 'Overview' }).waitFor()
    // A click outside closes it too.
    await page.locator('.cheese-account-menu > button').click()
    await page.getByRole('button', { name: 'App Settings' }).click()
    await panel.waitFor()
    await page.mouse.click(5, 795)
    await panel.waitFor({ state: 'hidden' })
    expect(problems).toEqual([])
  })

  it('opens App Settings from a link, at a section and the part of it named', async () => {
    const { page } = await open()
    await page.goto(`${base}/?settings=alerts#quiet-hours`)
    const panel = page.getByRole('dialog', { name: 'Homefile settings' })
    await panel.getByText('Quiet hours').waitFor()
    await expect.poll(() => panel.getByText('Quiet hours').evaluate((el) => {
      const box = el.getBoundingClientRect()
      return box.top >= 0 && box.bottom <= innerHeight
    })).toBe(true)
  })

  it('makes App Settings a full-screen sheet on a phone, its sections along the top', async () => {
    const { page } = await open({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true })
    await page.goto(`${base}/?settings=general`)
    const nav = page.getByRole('dialog', { name: 'Homefile settings' }).getByRole('navigation')
    await nav.waitFor()
    const [first, second] = await nav.getByRole('button').evaluateAll(els => els.map(e => e.getBoundingClientRect().top))
    expect(first).toBe(second)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  })

  it('shows the shared sign-in screen once signed out', async () => {
    const { page } = await open()
    await page.locator('.cheese-account-menu > button').click()
    await page.getByRole('button', { name: 'Sign out' }).click()
    await page.getByRole('heading', { name: 'Sign in to Homefile' }).waitFor()
    // It says where the sign-in happens and what the app does.
    await page.getByText('You\'ll sign in at auth.poweredbycheese.com and come straight back here.').waitFor()
    expect(await page.getByRole('complementary', { name: 'What Homefile does' }).getByRole('listitem').count()).toBe(3)
    await page.getByRole('button', { name: 'Continue with Cheese ID' }).click()
    await page.getByRole('heading', { name: 'Overview' }).waitFor()
  })

  it('offers the person\'s own apps first, then every other app', async () => {
    const at = Math.floor(Date.now() / 1000) - 60
    const { page } = await open({}, { 'cheese-signed-in': String(at), 'cheese-apps': 'gather' })
    await page.locator('.cheese-app-grid > button').click()
    // Home first, then the apps, and no help or policies (G, 2026-12-10).
    const panel = page.locator('.cheese-popover-panel')
    expect(await panel.locator('a').first().getAttribute('href')).toBe('https://poweredbycheese.com')
    expect(await panel.getByRole('link', { name: /Help|Terms|Privacy|Contact|About/ }).count()).toBe(0)
    const yours = page.getByRole('region', { name: 'Your apps' })
    // Homefile is the app in use, so its bar has just put it first.
    expect(await yours.getByRole('link').allInnerTexts()).toEqual(['Homefile', 'Gather'])
    // Every app is listed (G, 2026-12-10); one they may be refused is tagged.
    const more = page.getByRole('region', { name: 'More apps' })
    expect(await more.getByRole('link').count()).toBe(6)
    expect(await more.getByRole('link', { name: /Chartbench/ }).innerText()).toContain('admins only')
    await more.getByRole('link', { name: 'Space Tasking' }).hover()
    await page.locator('link[rel="preconnect"][href="https://satellite.poweredbycheese.com"]').waitFor({ state: 'attached' })
  })

  it('marks Help with a dot when the app has something new, until Help is opened', async () => {
    const { page } = await open()
    const today = new Date().toISOString().slice(0, 10)
    await page.route(url => url.pathname === '/apps.json', route => route.fulfill({
      json: [{ name: 'Homefile', app: 'homefile', hobby: 'coding', status: 'live', path: '/coding/homefile', news: today }],
      headers: { 'access-control-allow-origin': base },
    }))
    await page.locator('.cheese-account-menu > button').click()
    const help = page.getByRole('link', { name: /Help.*something new/ })
    await help.waitFor()
    await help.evaluate(a => a.addEventListener('click', e => e.preventDefault()))
    await help.click()
    expect(await page.evaluate(() => localStorage.getItem('cheese-news-seen'))).toBe(today)
  })

  it('edits in a sheet with Cancel and Save in its header, and keeps what was typed', async () => {
    for (const options of [{}, { viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true }]) {
      const { page, problems } = await open(options)
      await page.getByRole('button', { name: 'Edit', exact: true }).click()
      const sheet = page.getByRole('dialog', { name: 'Edit item' })
      await sheet.getByLabel('Item name').fill('Furnace filter')
      // `keep`: a click on the backdrop, or Escape however often, loses nothing.
      await page.mouse.click(5, 5)
      await page.keyboard.press('Escape')
      await page.keyboard.press('Escape')
      await page.waitForTimeout(400)
      expect(await sheet.isVisible()).toBe(true)
      expect(await sheet.getByLabel('Item name').inputValue()).toBe('Furnace filter')
      await sheet.getByRole('button', { name: 'Save' }).click()
      await sheet.getByRole('button', { name: 'Saving…' }).waitFor()
      await sheet.waitFor({ state: 'hidden' })
      await page.getByText('Saved', { exact: true }).waitFor()
      await page.getByRole('button', { name: 'Edit', exact: true }).click()
      await sheet.getByRole('button', { name: 'Cancel' }).click()
      await sheet.waitFor({ state: 'hidden' })
      expect(problems).toEqual([])
    }
  })

  it('rests at peek, half or full on a phone, with the page behind it live, and goes when dragged off', async () => {
    const { page } = await open({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true })
    await page.getByRole('button', { name: 'Details' }).click()
    const sheet = page.getByRole('dialog', { name: 'ISS (ZARYA)' })
    const height = async () => Math.round((await sheet.boundingBox())!.height)
    const drag = async (by: number) => {
      const { x, y } = (await sheet.getByRole('heading').boundingBox())!
      await page.mouse.move(x + 20, y + 5)
      await page.mouse.down()
      await page.mouse.move(x + 20, y + 5 + by / 2)
      await page.mouse.move(x + 20, y + 5 + by)
      await page.mouse.up()
    }
    await expect.poll(height).toBe(400)
    // A mouse's click on the grip steps the sheet up, as a tap does.
    await sheet.getByRole('button', { name: 'Make larger' }).click()
    await expect.poll(height).toBe(776)
    await drag(300)
    await expect.poll(height).toBe(400)
    await drag(-300)
    await expect.poll(height).toBe(776)
    await drag(560)
    await expect.poll(height).toBe(148)
    // The page is not blocked: a button above the sheet still works.
    await page.getByRole('button', { name: 'Compact' }).click()
    await page.locator('html.cheese-compact').waitFor()
    // By keyboard, the grip goes one stop up.
    await sheet.getByRole('button', { name: 'Make larger' }).press('Enter')
    await expect.poll(height).toBe(400)
    await drag(390)
    await sheet.waitFor({ state: 'hidden' })
  })

  it('is a card at the side on a wide screen, closed by Escape', async () => {
    const { page } = await open()
    await page.getByRole('button', { name: 'Details' }).click()
    const sheet = page.getByRole('dialog', { name: 'ISS (ZARYA)' })
    const box = (await sheet.boundingBox())!
    expect([box.width, 1280 - box.x - box.width]).toEqual([380, 16])
    await page.keyboard.press('Escape')
    await sheet.waitFor({ state: 'hidden' })
  })

  it('removes at once and puts it back on Undo', async () => {
    const { page } = await open()
    const row = page.getByRole('button', { name: 'Clean gutters' })
    await row.click()
    await row.waitFor({ state: 'hidden' })
    await page.getByRole('button', { name: 'Undo' }).click()
    await row.waitFor()
    expect(await page.getByText('Gutters removed').count()).toBe(0)
  })

  it('says an app is down, and that the browser is offline when that is why, and tries again', async () => {
    const { page } = await open()
    await page.getByRole('tab', { name: 'Down' }).click()
    await page.getByRole('heading', { name: 'Homefile is offline right now' }).waitFor()
    await page.getByText('Your list is safe.').waitFor()
    await page.getByRole('button', { name: 'Try again' }).last().click()
    await page.getByText('Tried 1').waitFor()
    await page.context().setOffline(true)
    await page.getByRole('heading', { name: 'You\'re offline' }).waitFor()
    // Back online, it asks by itself.
    await page.context().setOffline(false)
    await page.getByText('Tried 2').waitFor()
  })

  it('closes a menu with a tap outside on a phone, without pressing what is under the tap', async () => {
    const { page } = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
    const under = await page.getByRole('button', { name: 'Add a document' }).boundingBox()
    const tap = () => page.touchscreen.tap(under!.x + 20, under!.y + 10)
    await page.locator('.cheese-app-grid > button').tap()
    await page.locator('.cheese-popover-panel').waitFor()
    await tap()
    await page.locator('.cheese-popover-panel').waitFor({ state: 'detached' })
    expect(await page.getByText('Nothing to add in the playground').count()).toBe(0)
    await tap()
    await page.getByText('Nothing to add in the playground').waitFor()
  })

  it('shows the chosen App Settings section in a phone\'s strip, opened from a link', async () => {
    const { page } = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
    await page.goto(`${base}/?settings=data`)
    const on = page.getByRole('dialog', { name: 'Homefile settings' }).getByRole('button', { name: 'Your data' })
    await on.waitFor()
    await expect.poll(() => on.evaluate(el => el.getBoundingClientRect().right <= innerWidth)).toBe(true)
  })

  it('has one page for an address with nothing at it, with the family\'s bar', async () => {
    const res = await fetch(`${base}/nothing-here`, { headers: { accept: 'text/html' } })
    expect(res.status).toBe(404)
    const html = await res.text()
    expect(html).toContain('Page not found')
    expect(html).toContain('cheese-topbar')
    expect(html).not.toMatch(/Nuxt<\/title>/)
  })

  it('goes anywhere from Ctrl K: the app\'s places, its sections, and the other apps', async () => {
    const { page, problems } = await open()
    const go = page.getByRole('dialog', { name: 'Go to…' })
    await page.keyboard.press('Control+k')
    const box = go.getByRole('combobox', { name: 'Where to' })
    await expect.poll(() => box.evaluate(el => el === document.activeElement)).toBe(true)
    for (const name of ['Accounts', 'No access page', 'Gather App', 'Help Help']) await go.getByRole('option', { name }).waitFor()
    await box.fill('no ac')
    expect(await go.getByRole('option').count()).toBe(1)
    await page.keyboard.press('Enter')
    await page.getByRole('heading', { name: 'You don\'t have access to Homefile' }).waitFor()
    // Arrow keys choose; another app is another site.
    await page.keyboard.press('Control+k')
    await box.fill('ch')
    await page.keyboard.press('ArrowDown')
    expect(await go.getByRole('option', { selected: true }).innerText()).toContain('Chartbench')
    await page.keyboard.press('Control+k')
    await go.waitFor({ state: 'hidden' })
    expect(problems).toEqual([])
  })
})
