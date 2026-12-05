import { readTheme, themeCookie, type CheeseTheme } from '../utils/theme'

/**
 * The person's light/dark choice, shared by every app in the family: one
 * cookie on the family's domain, so a choice made in one app is the choice
 * in the next. Rind keeps the choice; the app applies it (each has its own
 * way of going dark), by watching `theme` or with `onChange`.
 */
export function useCheeseTheme(onChange?: (theme: CheeseTheme) => void) {
  const theme = useState<CheeseTheme>('cheese-theme', () => 'system')
  function set(next: CheeseTheme) {
    theme.value = next
    if (import.meta.client) document.cookie = themeCookie(next, location.hostname)
    onChange?.(next)
  }
  onMounted(() => {
    const saved = readTheme(document.cookie)
    if (!saved) return
    theme.value = saved
    onChange?.(saved)
  })
  return { theme, set }
}
