import { mergeApps, type ListedApp } from '../utils/family'

/**
 * The apps for the switcher. Read in the browser, after the page shows, so an app never waits on the home page.
 * `dedupe: 'defer'`: a second reader while one is under way shares it; the default cancels the first.
 */
export function useCheeseApps() {
  const { cheese } = useAppConfig()
  const { data } = useFetch<ListedApp[]>(cheese.appsUrl, { server: false, lazy: true, key: 'cheese-apps', dedupe: 'defer', default: () => [] })
  return computed(() => mergeApps(data.value, cheese.home))
}
