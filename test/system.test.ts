import { readFileSync, statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { FAMILY, groupApps } from '../app/utils/family'
import { isTyping } from '../app/utils/keys'
import { recentApps, recentCookie } from '../app/utils/recent'
import { systemClasses } from '../app/utils/system'

describe('systemClasses', () => {
  it('leaves an app that has not opted in alone', () => {
    expect(systemClasses({ system: false, scheme: 'both', density: 'compact' })).toEqual([])
  })
  it('follows the app\'s scheme and density', () => {
    expect(systemClasses({ system: true, scheme: 'both', density: 'normal' })).toEqual(['cheese-app', 'cheese-app-auto'])
    expect(systemClasses({ system: true, scheme: 'dark', density: 'compact' })).toEqual(['cheese-app', 'cheese-dark', 'cheese-compact'])
    expect(systemClasses({ system: true, scheme: 'light', density: 'normal' })).toEqual(['cheese-app'])
  })
})

// WCAG AA for text, both ways round: the accent as a link on the page and card, and the primary button's label on it.
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map(i => Number.parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi! + 0.05) / (lo! + 0.05)
}
const css = readFileSync(new URL('../app/assets/cheese.css', import.meta.url), 'utf8')
const light = css.slice(css.indexOf(':root {'))
const dark = css.slice(css.indexOf(':root.cheese-dark,'))
const token = (from: string, name: string) => from.match(new RegExp(`--cheese-${name}: (#[0-9a-f]{6})`))![1]!

describe('colours', () => {
  for (const [scheme, sheet] of [['light', light], ['dark', dark]] as const) {
    const grounds = [token(sheet, 'page'), token(sheet, 'paper')]
    it(`reads on ${scheme} pages and cards`, () => {
      for (const ground of grounds) for (const name of ['ink', 'quiet', 'good', 'warn', 'bad']) expect(contrast(token(sheet, name), ground), `${name} on ${ground}`).toBeGreaterThanOrEqual(4.5)
    })
    it(`reads in every app's accent, ${scheme}`, () => {
      for (const a of FAMILY) for (const ground of [...grounds, token(sheet, 'on-accent')]) expect(contrast(a.accent[scheme], ground), `${a.app} on ${ground}`).toBeGreaterThanOrEqual(4.5)
    })
  }
  it('gives a dark choice and a dark system the same values', () => {
    const blocks = [...css.matchAll(/--cheese-gold: #f5c04a;[^}]*color-scheme: dark;/g)].map(m => m[0].replace(/\s+/g, ' '))
    expect(blocks).toHaveLength(2)
    expect(blocks[0]).toBe(blocks[1])
  })
})

describe('the display face', () => {
  it('stays one small file with its licence beside it', () => {
    expect(statSync(new URL('../app/assets/fonts/fraunces-600.woff2', import.meta.url)).size).toBeLessThan(25_000)
    expect(readFileSync(new URL('../app/assets/fonts/OFL.txt', import.meta.url), 'utf8')).toContain('SIL OPEN FONT LICENSE')
  })
})

describe('groupApps', () => {
  const names = (who: Partial<Parameters<typeof groupApps>[1]>) => Object.fromEntries(groupApps(FAMILY, { signedIn: false, admin: false, recent: [], current: '', ...who }).map(g => [g.id, g.apps.map(a => a.app)]))
  it('shows a visitor the open apps first and none they would be refused', () => {
    const g = names({})
    expect(Object.keys(g)).toEqual(['open', 'cheese-id'])
    expect(g.open).toEqual(['cyclingvigilante', 'woodworking'])
    expect(g['cheese-id']).not.toContain('chartbench')
    expect(g['cheese-id']).not.toContain('cheddar')
  })
  it('shows someone signed in their own first, the last used at the top', () => {
    const g = names({ signedIn: true, recent: ['gather', 'cheddar'] })
    expect(Object.keys(g)).toEqual(['yours', 'open'])
    expect(g.yours!.slice(0, 2)).toEqual(['gather', 'cheddar'])
    expect(g.yours).not.toContain('chartbench')
  })
  it('shows admins everything, and always the app they are in', () => {
    expect(names({ signedIn: true, admin: true }).yours).toEqual(expect.arrayContaining(['chartbench', 'cheddar']))
    expect(names({ current: 'cheddar' })['cheese-id']).toContain('cheddar')
  })
})

describe('recent apps', () => {
  it('puts the app in use first, once', () => {
    expect(recentCookie('gather', 'cheese-apps=homefile.gather', 'gather.poweredbycheese.com')).toContain('cheese-apps=gather.homefile;')
    expect(recentCookie('gather', '', 'gather.poweredbycheese.com')).toContain('Domain=poweredbycheese.com')
  })
  it('ignores anything that is not an app name, and everything once signed out', () => {
    expect(recentApps('cheese-apps=homefile.<b>.sat_track')).toEqual(['homefile', 'sat_track'])
    expect(recentApps('cheese-apps=homefile; cheese-signed-in=100; cheese-signed-out=200')).toEqual([])
  })
})

describe('isTyping', () => {
  const press = (more: object) => ({ ctrlKey: false, metaKey: false, altKey: false, isComposing: false, defaultPrevented: false, target: null, ...more })
  it('leaves typing, modifiers and keys the app took alone', () => {
    expect(isTyping(press({}))).toBe(false)
    expect(isTyping(press({ metaKey: true }))).toBe(true)
    expect(isTyping(press({ defaultPrevented: true }))).toBe(true)
    expect(isTyping(press({ target: { closest: () => ({}) } }))).toBe(true)
  })
})
