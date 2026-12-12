import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ADMIN, FAMILY } from '../app/utils/family'
import { iconSvg, manifest } from '../app/utils/icons'
import { cheeseTitle } from '../app/utils/title'

const at = (app: string, file: string) => readFileSync(new URL(`../public/cheese/${app}/${file}`, import.meta.url))

describe('Home Screen icons', () => {
  for (const app of [...FAMILY, ADMIN]) {
    it(`are ${app.name}'s, as it looks now (else: node scripts/make-icons.mjs)`, () => {
      expect(at(app.app, 'icon.svg').toString().trim()).toBe(iconSvg(app))
      expect(JSON.parse(at(app.app, 'manifest.webmanifest').toString())).toEqual(manifest(app))
      // A PNG's width, from its header.
      for (const size of [180, 192, 512]) expect(at(app.app, `icon-${size}.png`).readUInt32BE(16)).toBe(size)
    })
  }
  it('tell the apps apart', () => {
    expect(new Set([...FAMILY, ADMIN].map(a => a.motif)).size).toBe(FAMILY.length + 1)
  })
})

describe('cheeseTitle', () => {
  it('is the page, then the app, and never the app twice', () => {
    expect(cheeseTitle('Accounts', 'Cheddar')).toBe('Accounts · Cheddar')
    expect(cheeseTitle(undefined, 'Cheddar')).toBe('Cheddar')
    expect(cheeseTitle('Cheddar', 'Cheddar')).toBe('Cheddar')
    expect(cheeseTitle('Sign in to Cheddar', 'Cheddar')).toBe('Sign in to Cheddar')
  })
})
