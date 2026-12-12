/**
 * The colour a phone's browser gives its own bars: the top bar's, in the
 * scheme on screen. Two tags go out with the server's page, one for each
 * system setting; in the browser one tag without `media` takes their place
 * and follows the family's Light or Dark choice (`dark`, from useCheeseDark).
 * Written here, not through useHead, which would add a second pair beside the
 * server's once their colour changed. CheeseTopBar calls it for an app with
 * `cheese.system`, whose own theme-color tags must go.
 */
export function useCheeseBrowserBar(dark: Ref<boolean>) {
  const { cheese } = useAppConfig()
  if (!cheese.system) return
  const LIGHT = '#ffffff'
  const DARK = '#1c1b19'
  if (import.meta.server) {
    useHead({ meta: cheese.scheme === 'both'
      ? [
          { name: 'theme-color', media: '(prefers-color-scheme: light)', content: LIGHT },
          { name: 'theme-color', media: '(prefers-color-scheme: dark)', content: DARK },
        ]
      : [{ name: 'theme-color', content: cheese.scheme === 'dark' ? DARK : LIGHT }] })
    return
  }
  onMounted(() => {
    const [tag = document.head.appendChild(document.createElement('meta')), ...rest] = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
    for (const r of rest) r.remove()
    tag.name = 'theme-color'
    tag.removeAttribute('media')
    watch(dark, (d) => { tag.content = d ? DARK : LIGHT }, { immediate: true })
  })
}
