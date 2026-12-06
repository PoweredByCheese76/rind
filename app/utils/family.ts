// The family, as Rind knows it at build time: each app's cheese and accent.
// Status, names and any app added later come from the home page's apps.json
// at run time (useCheeseApps); this list is the fallback and the colours.
export interface FamilyApp {
  app: string
  name: string
  motif: CheeseMotif
  accent: { light: string, dark: string }
  url: string
  status?: 'live' | 'beta' | 'building'
}

export const FAMILY: FamilyApp[] = [
  { app: 'homefile', name: 'Homefile', motif: 'gouda', accent: { light: '#3b6b96', dark: '#5a9bcb' }, url: 'https://homefile.poweredbycheese.com' },
  { app: 'cheddar', name: 'Cheddar', motif: 'cheddar', accent: { light: '#9a5300', dark: '#e8954f' }, url: 'https://cheddar.poweredbycheese.com' },
  { app: 'chartbench', name: 'Chartbench', motif: 'stilton', accent: { light: '#2962ff', dark: '#2962ff' }, url: 'https://chartbench.poweredbycheese.com' },
  { app: 'sat_track', name: 'Space Tasking', motif: 'emmental', accent: { light: '#16a34a', dark: '#4ade80' }, url: 'https://satellite.poweredbycheese.com' },
  { app: 'habit-tracker', name: 'Habit Tracker', motif: 'parmigiano', accent: { light: '#6d5bd0', dark: '#c9b8ff' }, url: '' },
  { app: 'cyclingvigilante', name: 'CyclingVigilante', motif: 'morbier', accent: { light: '#5b6b00', dark: '#e2ff3d' }, url: 'https://cyclingvigilante.poweredbycheese.com' },
  { app: 'gather', name: 'Gather', motif: 'chevre', accent: { light: '#204e43', dark: '#7fb59a' }, url: '' },
]

/** One entry of the home page's /apps.json. */
export interface ListedApp { name: string, app: string, hobby: string, status: 'live' | 'beta' | 'building', url?: string | null, path: string }

/** The switcher's list: the family, updated from apps.json where it answered. Apps without a URL are left out. */
export function mergeApps(listed: ListedApp[] | null, home: string): FamilyApp[] {
  if (!listed?.length) return FAMILY.filter(a => a.url)
  return listed.flatMap((l) => {
    const known = FAMILY.find(a => a.app === l.app.toLowerCase())
    const url = l.url || known?.url || `${home}${l.path}`
    return [{ motif: 'board' as CheeseMotif, accent: { light: '#8a5a00', dark: '#f5c04a' }, ...known, app: l.app.toLowerCase(), name: l.name, url, status: l.status }]
  })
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

/**
 * The home page's contact form, opened at "Feedback or an idea" and naming the
 * app it came from (G, 2026-12-06: a way to send feedback from the account menu).
 */
export function feedbackPath(app?: string): string {
  return `/contact?topic=feedback${app ? `&app=${encodeURIComponent(app)}` : ''}`
}
