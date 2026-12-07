import type { CheeseKey } from '../utils/keys'

/**
 * The shortcuts an app adds to the "?" list, for as long as the component
 * calling this is on the page. The app handles the keys itself; "/" and "?"
 * are the family's (CheeseKeys, in the bar of an app with `cheese.system`).
 * "/" goes to the first visible element marked `data-cheese-search`.
 */
export function useCheeseKeys(keys: CheeseKey[] = []) {
  const all = useState<CheeseKey[]>('cheese-keys', () => [])
  onMounted(() => { all.value = [...all.value, ...keys] })
  onBeforeUnmount(() => { all.value = all.value.filter(k => !keys.some(mine => mine.keys === k.keys && mine.does === k.does)) })
  return all
}
