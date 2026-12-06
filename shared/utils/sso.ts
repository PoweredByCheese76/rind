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

/** Whether the person's last word anywhere in the family was signing out (not since signed in through Cheese ID). */
export function signedOutLast(cookies: string | null | undefined, now = nowSeconds()): boolean {
  const signedIn = readStamp(cookies, SIGNED_IN, now)
  const signedOut = readStamp(cookies, SIGNED_OUT, now)
  return signedOut !== null && (signedIn === null || signedOut >= signedIn)
}

/**
 * Whether a signed-out app may try a silent sign-in now, as the value to put
 * in its SILENT cookie (`silentClaimCookie`) before it goes, or null for no.
 * No while the person's last word was signing out; otherwise once for each
 * sign-in anywhere (and once when there has been none), so signing in to one
 * app brings the others along.
 */
export function silentClaim(cookies: string | null | undefined, now = nowSeconds()): string | null {
  if (signedOutLast(cookies, now)) return null
  const claim = String(readStamp(cookies, SIGNED_IN, now) ?? 0)
  return readCookie(cookies, SILENT) === claim ? null : claim
}

/** The cookie that claims a silent attempt, shared by this app's tabs until the browser closes. */
export function silentClaimCookie(claim: string, hostname: string): string {
  return cookieString(SILENT, claim, hostname)
}

/** What CheeseTopBar's `sign-out` says: the person's own Sign out (`everywhere`), or the guard ending a session signed out elsewhere. */
export interface CheeseSignOut { everywhere: boolean }

// ---- Signing out everywhere (every device): the family's sign-out record.
//
// The cookies above reach this browser's apps only. For every device, the
// app's server records the sign-out with the Powered by Cheese admin
// (admin.poweredbycheese.com, its server/utils/family.ts), and every app's
// server reads the record and ends that person's sessions. Each sign-out has a
// number in order (`seq`): a session keeps the newest number there was when
// it began (`familyLatest`) and ends when a sign-out for its person comes with
// a higher one. Its time (`at`) is only for refusing a Cheese ID sign-in whose
// session began before it (`staleCheeseIdSession`).
//
// Server only: FAMILY_TOKEN (shared by the family's apps) and FAMILY_URL
// (default https://admin.poweredbycheese.com) come from the environment.

export interface FamilySignOut { seq: number, sub: string, at: number }

// Read through globalThis: shared/ is type-checked without Node's types in
// apps that have none (Gather), and these run only on the server.
const env = (name: string) => (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env[name] || ''

function familyApi(path: string, init: RequestInit = {}): Promise<Response> | null {
  const token = env('FAMILY_TOKEN')
  if (!token) return null
  const base = (env('FAMILY_URL') || 'https://admin.poweredbycheese.com').replace(/\/+$/, '')
  return fetch(`${base}/api/family/sign-outs${path}`, {
    ...init,
    headers: { 'authorization': `Bearer ${token}`, 'accept': 'application/json', ...(init.body ? { 'content-type': 'application/json' } : {}) },
    signal: AbortSignal.timeout(5000),
  })
}

/** Records that this person (their Cheese ID subject) signed out everywhere. False when it couldn't be recorded. */
export async function familySignOut(sub: string): Promise<boolean> {
  const res = await familyApi('', { method: 'POST', body: JSON.stringify({ sub }) })?.catch(() => null)
  return !!res?.ok
}

/** The sign-outs after `after`, and the newest number; null when the record can't be reached (or isn't set up). */
export async function familySignOutsSince(after: number): Promise<{ latest: number, items: FamilySignOut[] } | null> {
  const res = await familyApi(`?after=${Math.max(0, Math.floor(after))}`)?.catch(() => null)
  if (!res?.ok) return null
  return await res.json().catch(() => null) as { latest: number, items: FamilySignOut[] } | null
}

/**
 * The newest sign-out number, for a session beginning now to keep; null when
 * the record can't be reached. Then keep the newest number this server last
 * read instead (its poller's cursor), never 0: from 0, every sign-out of the
 * last 35 days would end the new session.
 */
export async function familyLatest(): Promise<number | null> {
  return (await familySignOutsSince(Number.MAX_SAFE_INTEGER))?.latest ?? null
}

/** This person's last sign-out everywhere, or null for none; undefined when the record can't be reached. */
export async function familyLastSignOut(sub: string): Promise<FamilySignOut | null | undefined> {
  const res = await familyApi(`?sub=${encodeURIComponent(sub)}`)?.catch(() => null)
  if (!res?.ok) return undefined
  const body = await res.json().catch(() => null) as { items?: FamilySignOut[] } | null
  return body?.items?.[0] ?? null
}

/**
 * Whether a Cheese ID sign-in comes from a session Kanidm began before this
 * person last signed out everywhere (`authTime`: the ID token's or userinfo's
 * auth_time, Unix seconds): one on a device the sign-out couldn't reach, which
 * it meant to end. Refuse it; the page ends Cheese ID's session on that device
 * (LOGOUT_REQUEST) and starts once more. Kanidm 1.12 sends auth_time in both;
 * a sign-in without one fails open (not stale), as the record does, so a
 * provider that leaves it out can never lock a person out.
 */
export function staleCheeseIdSession(authTime: unknown, last: FamilySignOut | null | undefined): boolean {
  if (!last || authTime === undefined || authTime === null || authTime === '') return false
  const t = Number(authTime)
  return !(Number.isFinite(t) && t >= last.at)
}

/**
 * Whether a Cheese ID sign-in's claims (the ID token's or userinfo's: `sub`,
 * `auth_time`) come from a session begun before the person last signed out
 * everywhere: `staleCheeseIdSession` with the record asked. Refuse the
 * sign-in and send the page back to `useCheeseIdStaleRetry`. False when the
 * record can't be reached or the claims have no subject (fails open).
 */
export async function staleCheeseIdSignIn(claims: { sub?: unknown, auth_time?: unknown } | null | undefined): Promise<boolean> {
  const sub = claims?.sub
  if (typeof sub !== 'string' || !sub) return false
  return staleCheeseIdSession(claims?.auth_time, await familyLastSignOut(sub))
}
