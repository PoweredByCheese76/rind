// The family's keyboard shortcuts (useCheeseKeys): "/" goes to the app's
// search, "?" lists the keys. Never while someone is typing.
export interface CheeseKey { keys: string, does: string }

/** Whether a key press belongs to something being typed in, or to a shortcut with a modifier. */
export function isTyping(e: Pick<KeyboardEvent, 'ctrlKey' | 'metaKey' | 'altKey' | 'isComposing' | 'defaultPrevented' | 'target'>): boolean {
  if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || e.defaultPrevented) return true
  const t = e.target as { closest?: (s: string) => unknown } | null
  return !!t?.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"], dialog')
}
