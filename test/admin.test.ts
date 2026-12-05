import { describe, expect, it } from 'vitest'
import { ADMIN_CACHE_MS, adminFrom, cachedAdmin, whoamiUrl } from '../app/utils/admin'

describe('adminFrom', () => {
  it('is true only for {"admin": true}', () => {
    expect(adminFrom({ admin: true })).toBe(true)
    for (const body of [{ admin: 'true' }, { admin: 1 }, { admin: false }, {}, null, 'admin', true]) expect(adminFrom(body)).toBe(false)
  })
})

describe('cachedAdmin', () => {
  const now = 1_000_000_000
  it('keeps a fresh answer, either way', () => {
    expect(cachedAdmin(JSON.stringify({ admin: true, at: now - 1000 }), now)).toBe(true)
    expect(cachedAdmin(JSON.stringify({ admin: false, at: now }), now)).toBe(false)
  })
  it('drops an old, future, malformed or missing one', () => {
    expect(cachedAdmin(JSON.stringify({ admin: true, at: now - ADMIN_CACHE_MS - 1 }), now)).toBeNull()
    expect(cachedAdmin(JSON.stringify({ admin: true, at: now + 1 }), now)).toBeNull()
    expect(cachedAdmin(JSON.stringify({ admin: 'yes', at: now }), now)).toBeNull()
    expect(cachedAdmin('{', now)).toBeNull()
    expect(cachedAdmin(null, now)).toBeNull()
  })
})

describe('whoamiUrl', () => {
  it('asks the admin app, or nothing when there is none', () => {
    expect(whoamiUrl('https://admin.poweredbycheese.com')).toBe('https://admin.poweredbycheese.com/api/whoami')
    expect(whoamiUrl('https://admin.poweredbycheese.com/')).toBe('https://admin.poweredbycheese.com/api/whoami')
    expect(whoamiUrl('')).toBe('')
  })
})
