// The family, as Rind knows it at build time: each app's cheese and accent.
// Status, names and any app added later come from the home page's apps.json
// at run time (useCheeseApps); this list is the fallback and the colours.

/**
 * Who can open an app: anyone, anyone with a Cheese ID, people invited to it,
 * or Powered by Cheese admins. What the lists show; each app enforces its own.
 */
export type CheeseAccess = 'open' | 'cheese-id' | 'invite' | 'admin'

export interface FamilyApp {
  app: string
  name: string
  motif: CheeseMotif
  accent: { light: string, dark: string }
  url: string
  access: CheeseAccess
  status?: 'live' | 'beta' | 'building'
  /** The day of its latest entry in What's new (YYYY-MM-DD). */
  news?: string
}

export const FAMILY: FamilyApp[] = [
  { app: 'homefile', name: 'Homefile', motif: 'gouda', accent: { light: '#3d7a5f', dark: '#5da882' }, url: 'https://homefile.poweredbycheese.com', access: 'cheese-id' },
  { app: 'cheddar', name: 'Cheddar', motif: 'cheddar', accent: { light: '#9a5300', dark: '#e8954f' }, url: 'https://cheddar.poweredbycheese.com', access: 'invite' },
  { app: 'chartbench', name: 'Chartbench', motif: 'stilton', accent: { light: '#2456e6', dark: '#6f96ff' }, url: 'https://chartbench.poweredbycheese.com', access: 'admin' },
  { app: 'sat_track', name: 'Space Tasking', motif: 'emmental', accent: { light: '#15803d', dark: '#4ade80' }, url: 'https://satellite.poweredbycheese.com', access: 'open' },
  { app: 'habit-tracker', name: 'Habit Tracker', motif: 'parmigiano', accent: { light: '#6d5bd0', dark: '#c9b8ff' }, url: 'https://habit-tracker.poweredbycheese.com', access: 'admin' },
  { app: 'wheel', name: 'Big Wheel', motif: 'gruyere', accent: { light: '#b4451f', dark: '#f0875a' }, url: 'https://wheel.poweredbycheese.com', access: 'admin' },
  { app: 'cyclingvigilante', name: 'CyclingVigilante', motif: 'morbier', accent: { light: '#5b6b00', dark: '#e2ff3d' }, url: 'https://cyclingvigilante.poweredbycheese.com', access: 'open' },
  { app: 'gather', name: 'Gather', motif: 'chevre', accent: { light: '#204e43', dark: '#7fb59a' }, url: 'https://gather.poweredbycheese.com', access: 'cheese-id' },
  { app: 'woodworking', name: 'Woodworking', motif: 'board', accent: { light: '#7a4a21', dark: '#dba56a' }, url: 'https://woodworking.poweredbycheese.com', access: 'open' },
]

/** The admin: never in the lists (the account menu offers it), but it has a badge and an icon like the rest. */
export const ADMIN: FamilyApp = { app: 'admin', name: 'Cheese Admin', motif: 'brie', accent: { light: '#8a5a00', dark: '#f5c04a' }, url: 'https://admin.poweredbycheese.com', access: 'admin' }

/** One entry of the home page's /apps.json. */
export interface ListedApp { name: string, app: string, hobby: string, status: 'live' | 'beta' | 'building', url?: string | null, path: string, access?: CheeseAccess, news?: string }

/** The switcher's list: the family, updated from apps.json where it answered. Apps without a URL are left out. */
export function mergeApps(listed: ListedApp[] | null, home: string): FamilyApp[] {
  if (!listed?.length) return FAMILY.filter(a => a.url)
  return listed.flatMap((l) => {
    const known = FAMILY.find(a => a.app === l.app.toLowerCase())
    const url = l.url || known?.url || `${home}${l.path}`
    return [{ motif: 'board' as CheeseMotif, accent: { light: '#8a5a00', dark: '#f5c04a' }, ...known, app: l.app.toLowerCase(), name: l.name, url, status: l.status, access: l.access ?? known?.access ?? 'cheese-id', news: l.news }]
  })
}

export interface AppGroup { id: 'yours' | 'more' | 'open' | 'cheese-id' | 'invite', label: string, apps: FamilyApp[] }

/**
 * Every app, in the order to offer them; none is left out (G, 2026-12-10:
 * "show all apps, not just the ones I'm signed into"). Signed in: the ones
 * they have used (the last used first), then all the rest. Signed out: the
 * open ones, those a Cheese ID opens, then those by invitation (the home
 * page's words and order). Each app still decides who may
 * open it; an admins' or invitation-only app carries a quiet tag for anyone
 * who isn't an admin (`restricted`).
 */
export function groupApps(apps: FamilyApp[], who: { signedIn: boolean, admin: boolean, recent: string[], current: string }): AppGroup[] {
  const groups: AppGroup[] = who.signedIn
    ? [
        { id: 'yours', label: 'Your apps', apps: who.recent.flatMap(r => apps.filter(a => a.app === r)) },
        { id: 'more', label: 'More apps', apps: apps.filter(a => !who.recent.includes(a.app)) },
      ]
    : [
        { id: 'open', label: 'Open to everyone', apps: apps.filter(a => a.access === 'open') },
        { id: 'cheese-id', label: 'With a Cheese ID', apps: apps.filter(a => a.access === 'cheese-id') },
        { id: 'invite', label: 'By invitation', apps: apps.filter(a => a.access === 'invite' || a.access === 'admin') },
      ]
  return groups.filter(g => g.apps.length)
}

/** The quiet tag on an app someone may be refused: none for an admin, who can open them all. */
export function restricted(a: FamilyApp, admin: boolean): string | undefined {
  if (admin) return undefined
  return a.access === 'admin' ? 'admins only' : a.access === 'invite' ? 'by invitation' : undefined
}

// The shared pages on the home site, linked as one quiet line at the foot of
// the Powered by Cheese panel (CheeseAppGrid; `label`), and by the older
// CheeseHelp (`long`), CheeseMenu and CheeseFooter: every app's Terms,
// Privacy, Content policy and Contact.
export const LEGAL_LINKS = [
  { label: 'Terms', long: 'Terms of use', path: '/legal/terms' },
  { label: 'Privacy', long: 'Privacy policy', path: '/legal/privacy' },
  { label: 'Content policy', long: 'Content policy', path: '/legal/content' },
  { label: 'Contact', long: 'Contact us', path: '/contact' },
] as const

// About Powered by Cheese, a page of its own on the home site.
export const ABOUT_PATH = '/about'

// The Cheese Center on the home site: the account page (who you are, what
// applies everywhere, each app's settings) and Help and legal, where each app
// has a section of its own at `${HELP_PATH}#<app>` (G chose this, 2026-12-06).
export const ACCOUNT_PATH = '/account'
export const HELP_PATH = '/help'

const NEWS_SEEN = 'cheese-news-seen'
const NEWS_DAYS = 30

/** Whether Help has something new to show: an entry from the last 30 days, later than the last one they opened Help on. */
export function isNews(news: string | undefined, seen: string | null, now = Date.now()): boolean {
  if (!news || (seen && seen >= news)) return false
  return now - Date.parse(news) < NEWS_DAYS * 86_400_000
}
export function newsSeen(): string | null {
  try { return localStorage.getItem(NEWS_SEEN) } catch { return null }
}
export function markNewsSeen(news: string) {
  try { localStorage.setItem(NEWS_SEEN, news) } catch { /* no storage: the dot stays */ }
}

/**
 * The home page's contact form, opened at "Feedback or an idea" and naming the
 * app it came from (G, 2026-12-06: a way to send feedback from the account menu).
 */
export function feedbackPath(app?: string): string {
  return `/contact?topic=feedback${app ? `&app=${encodeURIComponent(app)}` : ''}`
}
