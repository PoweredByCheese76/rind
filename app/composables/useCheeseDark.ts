/**
 * Whether Rind's parts should be dark. 'light' and 'dark' pin it; 'both'
 * follows the app: a `dark` class or data-theme="dark" on <html> (Nuxt UI,
 * Tailwind and the apps' own toggles), else the system setting.
 */
export function useCheeseDark() {
  const { cheese } = useAppConfig()
  const dark = ref(cheese.scheme === 'dark')
  if (cheese.scheme !== 'both' || import.meta.server) return dark

  const root = document.documentElement
  const media = matchMedia('(prefers-color-scheme: dark)')
  const read = () => {
    const theme = root.dataset.theme
    dark.value = root.classList.contains('dark') || theme === 'dark' || (theme !== 'light' && !root.classList.contains('light') && media.matches)
  }
  const observer = new MutationObserver(read)
  onMounted(() => {
    read()
    observer.observe(root, { attributes: true, attributeFilter: ['class', 'data-theme'] })
    media.addEventListener('change', read)
  })
  onBeforeUnmount(() => {
    observer.disconnect()
    media.removeEventListener('change', read)
  })
  return dark
}
