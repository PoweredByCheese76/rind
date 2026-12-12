export interface CheeseToastMessage { id: number, text: string, tone: 'plain' | 'good' | 'bad', action?: { label: string, run: () => unknown } }

/**
 * Short messages that something happened, shown by <CheeseToast /> (put one
 * in the app's layout). An error stays until it is dismissed; the rest go
 * after `ms`. Call it from the browser only.
 *
 * `undo('Filter removed', putItBack)` is the family's way to delete: do it at
 * once, say so, and offer Undo, instead of asking "Are you sure?" first. Keep
 * that question for what can't be put back.
 */
export function useCheeseToast() {
  const toasts = useState<CheeseToastMessage[]>('cheese-toasts', () => [])
  function dismiss(id: number) {
    toasts.value = toasts.value.filter(t => t.id !== id)
  }
  function show(text: string, tone: CheeseToastMessage['tone'] = 'plain', ms = 5000, action?: CheeseToastMessage['action']) {
    const id = (toasts.value.at(-1)?.id ?? 0) + 1
    toasts.value = [...toasts.value, { id, text, tone, action }]
    if (tone !== 'bad') setTimeout(() => dismiss(id), ms)
  }
  const undo = (text: string, run: () => unknown) => show(text, 'plain', 8000, { label: 'Undo', run })
  return { toasts, show, undo, dismiss }
}
