import { describe, expect, it } from 'vitest'
import { ABOUT_PATH, FAMILY, isNews, LEGAL_LINKS, mergeApps } from '../app/utils/family'
import { MOTIFS } from '../app/utils/motifs'

describe('mergeApps', () => {
  it('falls back to the family with URLs when apps.json is missing or empty', () => {
    expect(mergeApps(null, 'https://poweredbycheese.com').map(a => a.app)).toEqual(FAMILY.filter(a => a.url).map(a => a.app))
    expect(mergeApps([], 'https://poweredbycheese.com')).toHaveLength(FAMILY.filter(a => a.url).length)
  })

  it('takes names and status from apps.json and keeps the cheese and accent', () => {
    const [cv] = mergeApps([{ name: 'CyclingVigilante', app: 'CyclingVigilante', hobby: 'cycling', status: 'building', url: 'https://cyclingvigilante.poweredbycheese.com', path: '/cycling/cyclingvigilante' }], 'https://poweredbycheese.com')
    expect(cv).toMatchObject({ app: 'cyclingvigilante', status: 'building', motif: 'morbier' })
  })

  it('links an app with no URL of its own to its page on the home page', () => {
    const [g] = mergeApps([{ name: 'New', app: 'new-app', hobby: 'coding', status: 'building', path: '/coding/new-app' }], 'https://poweredbycheese.com')
    expect(g.url).toBe('https://poweredbycheese.com/coding/new-app')
  })

  it('gives an app Rind does not know yet the family look', () => {
    const [n] = mergeApps([{ name: 'New', app: 'new-app', hobby: 'coding', status: 'beta', url: 'https://new.poweredbycheese.com', path: '/coding/new' }], 'https://poweredbycheese.com')
    expect(n.motif).toBe('board')
  })
})

describe('family', () => {
  it('draws every app with a motif that exists', () => {
    for (const a of FAMILY) expect(MOTIFS[a.motif], a.app).toBeTruthy()
  })
  it('uses lowercase repository names', () => {
    for (const a of FAMILY) expect(a.app).toBe(a.app.toLowerCase())
  })
})

describe('LEGAL_LINKS', () => {
  it('names every shared page the home site serves, once', () => {
    expect(LEGAL_LINKS.map(l => l.path)).toEqual(['/legal/terms', '/legal/privacy', '/legal/content', '/contact'])
  })
  it('keeps About on a page of its own, apart from the policies', () => {
    expect(ABOUT_PATH).toBe('/about')
    expect(LEGAL_LINKS.map(l => l.path)).not.toContain(ABOUT_PATH)
  })
})

describe('Cheese Center paths', () => {
  it('points the account menu and the Powered by Cheese panel at the home site', async () => {
    const { ACCOUNT_PATH, HELP_PATH, ABOUT_PATH } = await import('../app/utils/family')
    expect([ACCOUNT_PATH, HELP_PATH, ABOUT_PATH]).toEqual(['/account', '/help', '/about'])
  })

  it('opens feedback on the contact form, naming the app', async () => {
    const { feedbackPath } = await import('../app/utils/family')
    expect(feedbackPath('sat_track')).toBe('/contact?topic=feedback&app=sat_track')
    expect(feedbackPath()).toBe('/contact?topic=feedback')
  })
})

describe('isNews', () => {
  const now = Date.parse('2026-12-11')
  it('shows a new entry for 30 days, until Help is opened on it', () => {
    expect(isNews('2026-12-10', null, now)).toBe(true)
    expect(isNews('2026-12-10', '2026-12-01', now)).toBe(true)
    expect(isNews('2026-12-10', '2026-12-10', now)).toBe(false)
    expect(isNews('2026-11-01', null, now)).toBe(false)
    expect(isNews(undefined, null, now)).toBe(false)
  })
})
