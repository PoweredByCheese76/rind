// The shared light/dark choice (useCheeseTheme), as a cookie every app in
// the family can read: set on poweredbycheese.com, so each subdomain sees it.
export type CheeseTheme = 'light' | 'dark' | 'system'
export const THEMES: { id: CheeseTheme, label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'system', label: 'Auto' },
]
const NAME = 'cheese-theme'
const FAMILY_DOMAIN = 'poweredbycheese.com'

/** The saved choice in a Cookie header or document.cookie, if there is a valid one. */
export function readTheme(cookies: string): CheeseTheme | null {
  const value = cookies.split(';').map(c => c.trim().split('=')).find(([k]) => k === NAME)?.[1]
  return value === 'light' || value === 'dark' || value === 'system' ? value : null
}

/** The cookie that saves a choice for a year: family-wide on the family's hosts, this host only anywhere else (localhost, previews). */
export function themeCookie(theme: CheeseTheme, hostname: string): string {
  const family = hostname === FAMILY_DOMAIN || hostname.endsWith(`.${FAMILY_DOMAIN}`)
  return `${NAME}=${theme}; Path=/; Max-Age=31536000; SameSite=Lax${family ? `; Domain=${FAMILY_DOMAIN}; Secure` : ''}`
}
