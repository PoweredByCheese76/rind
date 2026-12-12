import type { CheesePlace } from '../utils/go'

/**
 * Places ⌘K (CheeseGo) can go in this app beyond the bar's sections, which it
 * knows already, for as long as the component calling this is on the page.
 * Pass a getter when they change: `useCheesePlaces(() => accounts.value.map(a => ({ label: a.name, to: `/accounts/${a.id}`, kind: 'Account' })))`.
 */
export function useCheesePlaces(places: MaybeRefOrGetter<CheesePlace[]>) {
  const all = useCheesePlaceSources()
  onMounted(() => { all.value = [...all.value, places] })
  onBeforeUnmount(() => { all.value = all.value.filter(p => p !== places) })
}

const sources = shallowRef<MaybeRefOrGetter<CheesePlace[]>[]>([])
/** For CheeseGo. Filled in the browser only, so the server's requests never share it. */
export const useCheesePlaceSources = () => sources
