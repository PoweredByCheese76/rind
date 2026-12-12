// An app's icon for a phone's Home Screen, and the manifest that names it:
// its badge in white on its accent, edge to edge (iPhone and Android each cut
// their own corners, and nothing is outside the middle 80%).
// scripts/make-icons.mjs draws them into public/cheese/<app>/.
import type { FamilyApp } from './family.ts'
import { MOTIFS } from './motifs.ts'

type Iconed = Pick<FamilyApp, 'app' | 'name' | 'motif' | 'accent'>

export function iconSvg(app: Iconed): string {
  const ground = app.accent.light
  const shapes = MOTIFS[app.motif].shapes.map(({ tag, attrs }) => {
    const { 'data-knockout': knockout, ...rest } = attrs
    const paint = attrs.fill === 'none' ? { stroke: knockout ? ground : '#ffffff' } : { fill: '#ffffff' }
    return `<${tag} ${Object.entries({ ...rest, ...paint }).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`
  })
  // The badge's 24 units at 72%, in the middle.
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" fill="${ground}"/><g transform="translate(3.36 3.36) scale(.72)">${shapes.join('')}</g></svg>`
}

export function manifest(app: Iconed) {
  const at = `/cheese/${app.app}`
  return {
    id: '/',
    name: app.name,
    short_name: app.name,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#fbfaf7',
    theme_color: '#ffffff',
    icons: [192, 512].flatMap(size => ['any', 'maskable'].map(purpose => ({ src: `${at}/icon-${size}.png`, sizes: `${size}x${size}`, type: 'image/png', purpose }))),
  }
}
