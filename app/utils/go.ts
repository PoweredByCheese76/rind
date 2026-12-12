// "Go anywhere" (⌘K, CheeseGo): what can be gone to, and what a few typed
// letters mean.
export interface CheesePlace {
  label: string
  /** A route of this app, or an address. */
  to?: string
  /** For a place that is something to do rather than somewhere to go. */
  run?: () => unknown
  /** A quiet word beside it: "App", "Settings", "Account". */
  kind?: string
  /** Other words someone might type. */
  words?: string
}

/** Every typed word starts a word of the place; those whose name starts with what was typed come first. */
export function findPlaces(places: CheesePlace[], typed: string): CheesePlace[] {
  const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  const asked = plain(typed).split(/\s+/).filter(Boolean)
  if (!asked.length) return places
  return places
    .filter((p) => {
      const words = plain(`${p.label} ${p.words ?? ''}`).split(/[^\p{L}\p{N}]+/u)
      return asked.every(a => words.some(w => w.startsWith(a)))
    })
    .sort((a, b) => Number(plain(b.label).startsWith(asked[0]!)) - Number(plain(a.label).startsWith(asked[0]!)))
}
