import fraunces from '../assets/fonts/fraunces-600.woff2?url'
import { systemClasses } from '../utils/system'
import { cheeseTitle } from '../utils/title'

/**
 * Preloads the display face the bar uses, and puts the Cheese design system on
 * <html> for an app that sets `cheese.system`. In a plugin, not a component,
 * so the server's first page and the app's error page have both. With it goes
 * the family's tab title (cheeseTitle), and with `cheese.install` the app's
 * Home Screen icon and manifest. An app's own titleTemplate wins.
 */
export default defineNuxtPlugin(() => {
  const { cheese } = useAppConfig()
  useHead({
    link: [{ rel: 'preload', as: 'font', type: 'font/woff2', href: fraunces, crossorigin: 'anonymous' }],
    htmlAttrs: cheese.system
      ? { class: systemClasses(cheese).join(' '), style: `--cheese-accent-light:${cheese.accent.light};--cheese-accent-dark:${cheese.accent.dark}` }
      : {},
  })
  if (cheese.system && cheese.name) useHead({ titleTemplate: title => cheeseTitle(title, cheese.name) }, { tagPriority: 'low' })
  if (cheese.install && cheese.app) {
    const at = `/cheese/${cheese.app}`
    useHead({
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: `${at}/icon.svg` },
        { rel: 'apple-touch-icon', href: `${at}/icon-180.png` },
        { rel: 'manifest', href: `${at}/manifest.webmanifest` },
      ],
      meta: [
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-title', content: cheese.name },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
      ],
    })
  }
})
