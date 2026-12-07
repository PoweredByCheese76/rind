import { groupApps } from '../utils/family'
import { recentApps } from '../utils/recent'

/**
 * The apps to offer this person, in groups (groupApps): theirs first, the
 * last used at the top, then the ones open to everyone. For the apps panel
 * and the home page. The browser's cookies are read once the page has
 * mounted, so a static page renders the visitor's view first.
 */
export function useCheesePanel() {
  const { cheese } = useAppConfig()
  const apps = useCheeseApps()
  const admin = useCheeseAdmin()
  const recent = ref<string[]>([])
  const signedIn = ref(false)
  onMounted(() => {
    recent.value = recentApps(document.cookie)
    // A sign-in through Cheese ID, or an app they are signed in to now; never after signing out.
    signedIn.value = !signedOutLast(document.cookie) && (readStamp(document.cookie, SIGNED_IN) !== null || recent.value.length > 0)
  })
  const groups = computed(() => groupApps(apps.value, { signedIn: signedIn.value, admin: admin.value, recent: recent.value, current: cheese.app }))
  return { groups, signedIn, admin }
}
