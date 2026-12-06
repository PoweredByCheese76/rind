// Single sign-on across the family: sign in once, sign out once.
//
// Cheese ID (Kanidm) keeps one session for the person, and each app keeps its
// own session on top of it. Kanidm has no way to end every app's session at
// once, so the family keeps two notes on poweredbycheese.com, which every
// app's pages and servers can read:
//
//   cheese-signed-in   when the person last signed in to any app through Cheese ID
//   cheese-signed-out  when the person last signed out of any app
//
// and each app keeps one of its own, on its host only:
//
//   cheese-session     when this app's session began
//
// An app's session that began before the last sign-out is over (`sessionEnded`).
// A signed-out app tries a silent sign-in (`prompt=none`) once for each new
// sign-in anywhere, and never while the person is signed out (`silentClaim`).
//
// Any page on the family's domain can write these cookies, so they can only
// end a session or start a trip to Cheese ID: never sign anyone in. Values
// are Unix seconds; one in the future is ignored, so a bad value can't end
// every session to come.
//
// Shared by the app and its server (Nuxt auto-imports a layer's shared/utils
// in both), so the server can set them in its sign-in callback.

export const SIGNED_IN = 'cheese-signed-in'
export const SIGNED_OUT = 'cheese-signed-out'
export const SESSION = 'cheese-session'
/** This app's claim on a silent attempt: the sign-in it was for, for this browser session. */
export const SILENT = 'cheese-silent'

const FAMILY_DOMAIN = 'poweredbycheese.com'
const YEAR = 31536000
/** Clocks differ a little between the person's devices and the servers. */
const SKEW = 300

/**
 * How a page asks Cheese ID (Kanidm, GET /ui/logout) to end its session: the
 * apps are on the same site as Cheese ID, so its session cookie goes along;
 * the answer can't be read (no-cors) and isn't needed; keepalive lets it
 * finish while the app moves on. test/sso-browser.test.ts proves it in Chromium.
 */
export const LOGOUT_REQUEST: RequestInit = { mode: 'no-cors', credentials: 'include', keepalive: true, cache: 'no-store' }

/** Unix seconds now. */
export function nowSeconds(): number {
  return Math.floor(Date.now() / 1000)
}

/** A cookie's value in a Cookie header or `document.cookie`, or null. */
export function readCookie(cookies: string | null | undefined, name: string): string | null {
  for (const part of (cookies ?? '').split(';')) {
    const at = part.indexOf('=')
    if (at > 0 && part.slice(0, at).trim() === name) return part.slice(at + 1).trim()
  }
  return null
}

/** A time cookie's value, or null when it is missing, not a time, or in the future. */
export function readStamp(cookies: string | null | undefined, name: string, now = nowSeconds()): number | null {
  const value = readCookie(cookies, name)
  if (!value || !/^\d{1,12}$/.test(value)) return null
  const at = Number(value)
  return at > 0 && at <= now + SKEW ? at : null
}

/** Whether `hostname` is the family's domain or one of its subdomains. */
export function familyHost(hostname: string): boolean {
  return hostname === FAMILY_DOMAIN || hostname.endsWith(`.${FAMILY_DOMAIN}`)
}

/**
 * A Set-Cookie / document.cookie string. `family` shares it with every app
 * when on the family's hosts; elsewhere (localhost, tests) it stays on the
 * host. `maxAge` 0 deletes it; none makes it last until the browser closes.
 */
export function cookieString(name: string, value: string, hostname: string, opts: { family?: boolean, maxAge?: number } = {}): string {
  const onFamily = familyHost(hostname)
  return [
    `${name}=${value}`,
    'Path=/',
    opts.maxAge === undefined ? '' : `Max-Age=${opts.maxAge}`,
    'SameSite=Lax',
    opts.family && onFamily ? `Domain=${FAMILY_DOMAIN}` : '',
    onFamily ? 'Secure' : '',
  ].filter(Boolean).join('; ')
}

/**
 * The cookies an app sets when someone signs in through Cheese ID, by the
 * button or silently: this app's session began now, and so did a sign-in the
 * other apps can follow. Set them in the sign-in callback, beside the app's
 * own session cookie, passing the request's cookies: the time is kept after
 * any sign-out this browser has on record, so a server whose clock is a
 * little behind the person's device can't start a session that looks older
 * than the sign-out before it (and is ended at once).
 */
export function signedInCookies(hostname: string, now = nowSeconds(), cookies?: string | null): string[] {
  const at = String(Math.max(now, (readStamp(cookies, SIGNED_OUT, now) ?? 0) + 1))
  return [
    cookieString(SIGNED_IN, at, hostname, { family: true, maxAge: YEAR }),
    cookieString(SESSION, at, hostname, { maxAge: YEAR }),
  ]
}

/**
 * The cookies that sign the person out of every app (the other apps end their
 * sessions when next opened). Pass the page's cookies: the time is kept no
 * earlier than just after the last sign-in and this app's session start on
 * record, which a server set by its own clock, so every session begun before
 * still ends.
 */
export function signedOutCookies(hostname: string, now = nowSeconds(), cookies?: string | null): string[] {
  const at = String(Math.max(now, (readStamp(cookies, SIGNED_IN, now) ?? 0) + 1, (readStamp(cookies, SESSION, now) ?? 0) + 1))
  return [
    cookieString(SIGNED_OUT, at, hostname, { family: true, maxAge: YEAR }),
    cookieString(SESSION, '', hostname, { maxAge: 0 }),
  ]
}

/**
 * Whether this app's session is over because the person signed out somewhere
 * after it began. A session with no start on record (begun before this was
 * in place) isn't ended here; the page records when it first sees it.
 */
export function sessionEnded(cookies: string | null | undefined, now = nowSeconds()): boolean {
  const out = readStamp(cookies, SIGNED_OUT, now)
  const began = readStamp(cookies, SESSION, now)
  return out !== null && began !== null && began < out
}

/**
 * Whether a signed-out app may try a silent sign-in now, as the value to put
 * in its SILENT cookie (`silentClaimCookie`) before it goes, or null for no.
 * No while the person's last word was signing out; otherwise once for each
 * sign-in anywhere (and once when there has been none), so signing in to one
 * app brings the others along.
 */
export function silentClaim(cookies: string | null | undefined, now = nowSeconds()): string | null {
  const signedIn = readStamp(cookies, SIGNED_IN, now)
  const signedOut = readStamp(cookies, SIGNED_OUT, now)
  if (signedOut !== null && (signedIn === null || signedOut >= signedIn)) return null
  const claim = String(signedIn ?? 0)
  return readCookie(cookies, SILENT) === claim ? null : claim
}

/** The cookie that claims a silent attempt, shared by this app's tabs until the browser closes. */
export function silentClaimCookie(claim: string, hostname: string): string {
  return cookieString(SILENT, claim, hostname)
}
