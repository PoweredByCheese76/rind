// Which apps this browser's person has been signed in to, the last used
// first: `cheese-apps` on poweredbycheese.com, set by the bar of each app they
// are signed in to (CheeseAccount). It orders the apps panel and the home
// page's "Your apps", and says whether to show an invitation-only app. It
// holds app names only and, like the family's other cookies, proves nothing:
// each app decides for itself who may open it.
import { cookieString, readCookie, signedOutLast } from '../../shared/utils/sso'

export const RECENT = 'cheese-apps'
const YEAR = 31536000

/** The apps in a Cookie header or document.cookie, last used first; none while the person's last word was signing out. */
export function recentApps(cookies: string): string[] {
  if (signedOutLast(cookies)) return []
  return savedApps(cookies)
}

function savedApps(cookies: string): string[] {
  return (readCookie(cookies, RECENT) ?? '').split('.').filter(a => /^[a-z0-9_-]{1,40}$/.test(a)).slice(0, 20)
}

/** The cookie that puts `app` first. */
export function recentCookie(app: string, cookies: string, hostname: string): string {
  return cookieString(RECENT, [app, ...savedApps(cookies).filter(a => a !== app)].join('.'), hostname, { family: true, maxAge: YEAR })
}
