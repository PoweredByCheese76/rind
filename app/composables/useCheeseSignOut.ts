/**
 * Sign out of every app at once (shared/utils/sso.ts). Ends the person's
 * Cheese ID session, so no app can sign them in again silently, and leaves
 * the family's "signed out" note, so every other app ends its own session
 * when next opened. The app then ends its own session as it always has.
 *
 * CheeseAccount's Sign out calls this before it emits `sign-out`; an app's
 * own Sign out buttons (a settings page) call it too.
 */
export function useCheeseSignOut() {
  const { cheese } = useAppConfig()
  return function signOutEverywhere() {
    if (!import.meta.client) return
    for (const c of signedOutCookies(location.hostname, nowSeconds(), document.cookie)) document.cookie = c
    if (!cheese.cheeseId) return
    // Kanidm's own sign-out ends its session on the server (LOGOUT_REQUEST).
    fetch(`${cheese.cheeseId}/ui/logout`, LOGOUT_REQUEST)
      .catch(() => { /* Cheese ID unreachable: the family note still keeps every app signed out. */ })
  }
}

/**
 * Ends this app's session when the person signed out in another app after
 * it began: on load, when `user` appears, and whenever the tab comes back
 * into view. `onEnded` is the app's own sign-out. A session with no start on
 * record is over while the person's last word was signing out, and otherwise
 * recorded as starting now.
 */
export function useCheeseSessionGuard(user: () => unknown, onEnded: () => void) {
  function check() {
    if (!user()) return
    const cookies = document.cookie
    if (readStamp(cookies, SESSION) === null) {
      // No start on record: a session from before single sign-on, or one whose
      // sign-out was cut short (a page left mid-request) after its start was
      // cleared. Over if the person's last word was signing out; else it starts now.
      if (!signedOutLast(cookies)) {
        document.cookie = cookieString(SESSION, String(nowSeconds()), location.hostname, { maxAge: 31536000 })
        return
      }
    }
    else if (!sessionEnded(cookies)) return
    document.cookie = cookieString(SESSION, '', location.hostname, { maxAge: 0 })
    onEnded()
  }
  function onVisible() {
    if (document.visibilityState === 'visible') check()
  }
  onMounted(() => {
    check()
    document.addEventListener('visibilitychange', onVisible)
  })
  onBeforeUnmount(() => document.removeEventListener('visibilitychange', onVisible))
  watch(user, (now, before) => {
    if (now && !before) {
      check()
      // Signed in: a later stale Cheese ID session may be ended and retried once again.
      sessionStorage.removeItem(STALE_RETRY)
    }
    // Signed out here (or the session ran out): the next sign-in starts afresh.
    if (!now && before) document.cookie = cookieString(SESSION, '', location.hostname, { maxAge: 0 })
  })
}

const STALE_RETRY = 'cheese-stale-retry'

/**
 * For the sign-in page, when the app's server refused a Cheese ID sign-in
 * from a session begun before the person last signed out everywhere
 * (`staleCheeseIdSession`): a Cheese ID session on this device that the
 * sign-out couldn't reach. Ends it (Kanidm's /ui/logout) and calls `start`,
 * the app's Cheese ID sign-in, once per tab until a sign-in succeeds; false
 * when it has already tried (show the app's message instead).
 */
export function useCheeseIdStaleRetry() {
  const { cheese } = useAppConfig()
  return async function retry(start: () => void): Promise<boolean> {
    if (!import.meta.client || !cheese.cheeseId || sessionStorage.getItem(STALE_RETRY)) return false
    sessionStorage.setItem(STALE_RETRY, '1')
    // Bounded: a Cheese ID that doesn't answer mustn't hold the page; the sign-in asks again.
    await fetch(`${cheese.cheeseId}/ui/logout`, { ...LOGOUT_REQUEST, signal: AbortSignal.timeout(5000) }).catch(() => {})
    start()
    return true
  }
}
