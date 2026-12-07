// What the Cheese design system puts on <html> (plugins/cheese-system.ts; the rules are in cheese.css).

/** The classes for an app's `cheese` config; none when it hasn't opted in. */
export function systemClasses(cheese: Pick<CheeseConfig, 'system' | 'scheme' | 'density'>): string[] {
  if (!cheese.system) return []
  return [
    'cheese-app',
    ...(cheese.scheme === 'both' ? ['cheese-app-auto'] : cheese.scheme === 'dark' ? ['cheese-dark'] : []),
    ...(cheese.density === 'compact' ? ['cheese-compact'] : []),
  ]
}
