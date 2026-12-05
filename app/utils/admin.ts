// Whether to offer the Powered by Cheese admin (admin.poweredbycheese.com) in
// the account menu. The admin app answers GET /api/whoami with {"admin": true}
// only to a browser signed in to it as a member of Cheese ID's pbc_admins
// group; everyone else gets false. Its answer is kept for a few minutes per
// app, so moving between pages doesn't ask again. The admin app checks
// every request itself: this only decides whether the row is shown.

export const ADMIN_CACHE_KEY = 'cheese-admin'
export const ADMIN_CACHE_MS = 10 * 60 * 1000

/** The kept answer, or null when there is none or it is too old to trust. */
export function cachedAdmin(raw: string | null, now: number): boolean | null {
  if (!raw) return null
  try {
    const { admin, at } = JSON.parse(raw) as { admin?: unknown, at?: unknown }
    if (typeof admin !== 'boolean' || typeof at !== 'number' || now - at > ADMIN_CACHE_MS || at > now) return null
    return admin
  }
  catch {
    return null
  }
}

/** The admin app's answer: true only for a body that says exactly so. */
export function adminFrom(body: unknown): boolean {
  return typeof body === 'object' && body !== null && (body as { admin?: unknown }).admin === true
}

/** The whoami URL for an admin app's origin, or '' when the app has none. */
export function whoamiUrl(adminUrl: string): string {
  return adminUrl ? `${adminUrl.replace(/\/$/, '')}/api/whoami` : ''
}
