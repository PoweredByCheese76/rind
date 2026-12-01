import { mergeApps, type ListedApp } from '../utils/family'

/** The apps for the switcher. Read in the browser, after the page shows, so an app never waits on the home page. */
export function useCheeseApps() {
  const { cheese } = useAppConfig()
  const { data } = useFetch<ListedApp[]>(cheese.appsUrl, { server: false, lazy: true, key: 'cheese-apps', default: () => [] })
  return computed(() => mergeApps(data.value, cheese.home))
}
