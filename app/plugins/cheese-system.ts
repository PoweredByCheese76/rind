import fraunces from '../assets/fonts/fraunces-600.woff2?url'
import { systemClasses } from '../utils/system'

/**
 * Preloads the display face the bar uses, and puts the Cheese design system on
 * <html> for an app that sets `cheese.system`. In a plugin, not a component,
 * so the server's first page and the app's error page have both.
 */
export default defineNuxtPlugin(() => {
  const { cheese } = useAppConfig()
  useHead({
    link: [{ rel: 'preload', as: 'font', type: 'font/woff2', href: fraunces, crossorigin: 'anonymous' }],
    htmlAttrs: cheese.system
      ? { class: systemClasses(cheese).join(' '), style: `--cheese-accent-light:${cheese.accent.light};--cheese-accent-dark:${cheese.accent.dark}` }
      : {},
  })
})
