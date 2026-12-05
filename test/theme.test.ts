import { describe, expect, it } from 'vitest'
import { readTheme, themeCookie } from '../app/utils/theme'

describe('the shared theme cookie', () => {
  it('reads a saved choice among other cookies', () => {
    expect(readTheme('a=1; cheese-theme=dark; b=2')).toBe('dark')
    expect(readTheme('cheese-theme=system')).toBe('system')
  })

  it('ignores a missing or made-up value', () => {
    expect(readTheme('')).toBeNull()
    expect(readTheme('cheese-theme=purple')).toBeNull()
    expect(readTheme('not-cheese-theme=dark')).toBeNull()
  })

  it('is shared by the whole family on its hosts', () => {
    for (const host of ['poweredbycheese.com', 'cheddar.poweredbycheese.com'])
      expect(themeCookie('dark', host)).toContain('Domain=poweredbycheese.com; Secure')
  })

  it('stays on the host anywhere else', () => {
    for (const host of ['localhost', 'notpoweredbycheese.com', 'poweredbycheese.com.evil.test'])
      expect(themeCookie('light', host)).not.toContain('Domain=')
  })
})
