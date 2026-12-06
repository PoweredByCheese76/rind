import { afterEach, describe, expect, it, vi } from 'vitest'
import { SESSION, SIGNED_IN, SIGNED_OUT, SILENT, cookieString, readStamp, familyLastSignOut, familyLatest, familySignOut, sessionEnded, signedOutLast, staleCheeseIdSignIn, signedInCookies, staleCheeseIdSession, signedOutCookies, silentClaim } from '../shared/utils/sso'

const NOW = 1_800_000_000
const jar = (c: Record<string, string | number>) => Object.entries(c).map(([k, v]) => `${k}=${v}`).join('; ')

describe('the family sign-in notes', () => {
  it('reads a time, and ignores a missing, made-up or future one', () => {
    expect(readStamp(jar({ a: 1, [SIGNED_OUT]: NOW - 5 }), SIGNED_OUT, NOW)).toBe(NOW - 5)
    expect(readStamp('', SIGNED_OUT, NOW)).toBeNull()
    expect(readStamp(jar({ [SIGNED_OUT]: 'soon' }), SIGNED_OUT, NOW)).toBeNull()
    expect(readStamp(jar({ [SIGNED_OUT]: NOW + 86400 }), SIGNED_OUT, NOW)).toBeNull()
    expect(readStamp(jar({ [`x${SIGNED_OUT}`]: NOW }), SIGNED_OUT, NOW)).toBeNull()
  })

  it('shares the sign-in and sign-out notes with the family, and keeps the session start on the host', () => {
    const [signedIn, session] = signedInCookies('homefile.poweredbycheese.com', NOW)
    expect(signedIn).toBe(`${SIGNED_IN}=${NOW}; Path=/; Max-Age=31536000; SameSite=Lax; Domain=poweredbycheese.com; Secure`)
    expect(session).toBe(`${SESSION}=${NOW}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`)
    const [signedOut, cleared] = signedOutCookies('cheddar.poweredbycheese.com', NOW)
    expect(signedOut).toContain(`${SIGNED_OUT}=${NOW}`)
    expect(signedOut).toContain('Domain=poweredbycheese.com')
    expect(cleared).toBe(`${SESSION}=; Path=/; Max-Age=0; SameSite=Lax; Secure`)
  })

  it('keeps a sign-in after the sign-out on record, whatever the server\'s clock says', () => {
    // The server's clock 2 s behind the device that signed out.
    const [signedIn, session] = signedInCookies('homefile.poweredbycheese.com', NOW - 2, jar({ [SIGNED_OUT]: NOW }))
    expect(signedIn).toContain(`${SIGNED_IN}=${NOW + 1};`)
    expect(session).toContain(`${SESSION}=${NOW + 1};`)
    expect(sessionEnded(jar({ [SESSION]: NOW + 1, [SIGNED_OUT]: NOW }), NOW)).toBe(false)
    // An old sign-out changes nothing; a far-future one is ignored.
    expect(signedInCookies('x.poweredbycheese.com', NOW, jar({ [SIGNED_OUT]: NOW - 50 }))[0]).toContain(`=${NOW};`)
    expect(signedInCookies('x.poweredbycheese.com', NOW, jar({ [SIGNED_OUT]: NOW + 86400 }))[0]).toContain(`=${NOW};`)
  })

  it('keeps a sign-out after the sign-in and session on record, whatever the device\'s clock says', () => {
    // The device's clock 2 s behind the server that began this session.
    const cookies = jar({ [SIGNED_IN]: NOW, [SESSION]: NOW })
    const [signedOut] = signedOutCookies('cheddar.poweredbycheese.com', NOW - 2, cookies)
    expect(signedOut).toContain(`${SIGNED_OUT}=${NOW + 1};`)
    expect(sessionEnded(jar({ [SESSION]: NOW, [SIGNED_OUT]: NOW + 1 }), NOW)).toBe(true)
    expect(signedOutCookies('cheddar.poweredbycheese.com', NOW)[0]).toContain(`=${NOW};`)
  })

  it('stays on the host away from the family', () => {
    for (const host of ['localhost', 'poweredbycheese.com.evil.test'])
      expect(cookieString(SIGNED_OUT, '1', host, { family: true })).toBe(`${SIGNED_OUT}=1; Path=/; SameSite=Lax`)
  })
})

describe('signing out in one app ends the others', () => {
  it('ends a session that began before the sign-out', () => {
    expect(sessionEnded(jar({ [SESSION]: NOW - 100, [SIGNED_OUT]: NOW - 10 }), NOW)).toBe(true)
  })

  it('keeps a session begun after it (someone signed in again, maybe someone else)', () => {
    expect(sessionEnded(jar({ [SESSION]: NOW - 5, [SIGNED_OUT]: NOW - 10 }), NOW)).toBe(false)
  })

  it('keeps a session with no sign-out, or no start on record', () => {
    expect(sessionEnded(jar({ [SESSION]: NOW - 5 }), NOW)).toBe(false)
    expect(sessionEnded(jar({ [SIGNED_OUT]: NOW - 5 }), NOW)).toBe(false)
  })

  it('ends an old session even after a later sign-in elsewhere (Alice signs out, Bob signs in to another app)', () => {
    const cookies = jar({ [SESSION]: NOW - 100, [SIGNED_OUT]: NOW - 50, [SIGNED_IN]: NOW - 10 })
    expect(sessionEnded(cookies, NOW)).toBe(true)
  })

  it('isn\'t fooled by a sign-out note from the future', () => {
    expect(sessionEnded(jar({ [SESSION]: NOW - 100, [SIGNED_OUT]: NOW + 99999 }), NOW)).toBe(false)
  })
})

describe('signing in to one app brings the others along', () => {
  it('tries once when there is no note at all', () => {
    expect(silentClaim('', NOW)).toBe('0')
    expect(silentClaim(jar({ [SILENT]: 0 }), NOW)).toBeNull()
  })

  it('tries again for each new sign-in anywhere, once', () => {
    const cookies = jar({ [SIGNED_IN]: NOW - 10, [SILENT]: 0 })
    expect(silentClaim(cookies, NOW)).toBe(String(NOW - 10))
    expect(silentClaim(`${cookies.replace(`${SILENT}=0`, `${SILENT}=${NOW - 10}`)}`, NOW)).toBeNull()
  })

  it('never tries while the person\'s last word was signing out', () => {
    expect(silentClaim(jar({ [SIGNED_OUT]: NOW - 10 }), NOW)).toBeNull()
    expect(silentClaim(jar({ [SIGNED_IN]: NOW - 20, [SIGNED_OUT]: NOW - 10 }), NOW)).toBeNull()
  })

  it('tries after a sign-in that followed the sign-out', () => {
    expect(silentClaim(jar({ [SIGNED_IN]: NOW - 5, [SIGNED_OUT]: NOW - 10 }), NOW)).toBe(String(NOW - 5))
  })

  it('can\'t be made to loop by a sign-in note from the future', () => {
    expect(silentClaim(jar({ [SIGNED_IN]: NOW + 99999 }), NOW)).toBe('0')
  })
})

describe('the person\'s last word', () => {
  it('is signing out until a Cheese ID sign-in after it', () => {
    const now = 1_800_000_000
    expect(signedOutLast('', now)).toBe(false)
    expect(signedOutLast(`${SIGNED_OUT}=${now - 5}`, now)).toBe(true)
    expect(signedOutLast(`${SIGNED_OUT}=${now - 5}; ${SIGNED_IN}=${now - 5}`, now)).toBe(true)
    expect(signedOutLast(`${SIGNED_OUT}=${now - 5}; ${SIGNED_IN}=${now - 4}`, now)).toBe(false)
    expect(signedOutLast(`${SIGNED_IN}=${now - 4}`, now)).toBe(false)
  })
})

describe('signing out everywhere (the family sign-out record)', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('refuses a Cheese ID session begun before the last sign-out, and only then', () => {
    const last = { seq: 7, sub: 'u', at: 1000 }
    expect(staleCheeseIdSession(999, last)).toBe(true)
    expect(staleCheeseIdSession(undefined, last)).toBe(false)
    expect(staleCheeseIdSession(null, last)).toBe(false)
    expect(staleCheeseIdSession('1001', last)).toBe(false)
    expect(staleCheeseIdSession('999', last)).toBe(true)
    expect(staleCheeseIdSession('soon', last)).toBe(true)
    expect(staleCheeseIdSession(1000, last)).toBe(false)
    expect(staleCheeseIdSession(5, null)).toBe(false)
    expect(staleCheeseIdSession(5, undefined)).toBe(false)
  })

  it('calls nothing without FAMILY_TOKEN, and fails open', async () => {
    vi.stubEnv('FAMILY_TOKEN', '')
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    expect(await familySignOut('u')).toBe(false)
    expect(await familyLatest()).toBeNull()
    expect(await familyLastSignOut('u')).toBeUndefined()
    expect(fetch).not.toHaveBeenCalled()
  })

  it('records and reads with the token, at FAMILY_URL', async () => {
    vi.stubEnv('FAMILY_TOKEN', 't'.repeat(40))
    vi.stubEnv('FAMILY_URL', 'https://admin.test/')
    const fetch = vi.fn(async (url: string) => new Response(JSON.stringify(url.includes('sub=') ? { latest: 9, items: [{ seq: 9, sub: 'u', at: 5 }] } : { latest: 9, items: [] })))
    vi.stubGlobal('fetch', fetch)
    expect(await familySignOut('u')).toBe(true)
    expect(await familyLatest()).toBe(9)
    expect(await familyLastSignOut('u')).toEqual({ seq: 9, sub: 'u', at: 5 })
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://admin.test/api/family/sign-outs')
    expect(init.method).toBe('POST')
    expect((init.headers as Record<string, string>).authorization).toBe(`Bearer ${'t'.repeat(40)}`)
  })

  it('checks a sign-in\'s claims against that person\'s last sign-out, failing open', async () => {
    vi.stubEnv('FAMILY_TOKEN', 't'.repeat(40))
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ latest: 9, items: [{ seq: 9, sub: 'u', at: 100 }] }))))
    expect(await staleCheeseIdSignIn({ sub: 'u', auth_time: 99 })).toBe(true)
    expect(await staleCheeseIdSignIn({ sub: 'u', auth_time: 100 })).toBe(false)
    expect(await staleCheeseIdSignIn({ auth_time: 1 })).toBe(false)
    expect(await staleCheeseIdSignIn(null)).toBe(false)
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('down') }))
    expect(await staleCheeseIdSignIn({ sub: 'u', auth_time: 1 })).toBe(false)
  })

  it('reads an unreachable record as unknown, not as no sign-outs', async () => {
    vi.stubEnv('FAMILY_TOKEN', 't'.repeat(40))
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('down') }))
    expect(await familyLatest()).toBeNull()
    expect(await familyLastSignOut('u')).toBeUndefined()
  })
})
