import { ADMIN_CACHE_KEY, adminFrom, cachedAdmin, whoamiUrl } from '../utils/admin'

/**
 * Whether this browser's person is a Powered by Cheese admin, asked of the
 * admin app in the browser after the page shows (utils/admin.ts). False until
 * it answers, and whenever it can't be reached.
 */
export function useCheeseAdmin() {
  const { cheese } = useAppConfig()
  const admin = ref(false)
  onMounted(async () => {
    const url = whoamiUrl(cheese.admin)
    if (!url) return
    const kept = cachedAdmin(sessionStorage.getItem(ADMIN_CACHE_KEY), Date.now())
    if (kept !== null) {
      admin.value = kept
      return
    }
    try {
      const res = await fetch(url, { credentials: 'include', headers: { accept: 'application/json' } })
      admin.value = res.ok && adminFrom(await res.json())
    }
    catch {
      admin.value = false
    }
    sessionStorage.setItem(ADMIN_CACHE_KEY, JSON.stringify({ admin: admin.value, at: Date.now() }))
  })
  return admin
}
