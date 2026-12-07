export interface CheeseToastMessage { id: number, text: string, tone: 'plain' | 'good' | 'bad' }

/**
 * Short messages that something happened, shown by <CheeseToast /> (put one
 * in the app's layout). An error stays until it is dismissed; the rest go
 * after `ms`. Call it from the browser only.
 */
export function useCheeseToast() {
  const toasts = useState<CheeseToastMessage[]>('cheese-toasts', () => [])
  function dismiss(id: number) {
    toasts.value = toasts.value.filter(t => t.id !== id)
  }
  function show(text: string, tone: CheeseToastMessage['tone'] = 'plain', ms = 5000) {
    const id = (toasts.value.at(-1)?.id ?? 0) + 1
    toasts.value = [...toasts.value, { id, text, tone }]
    if (tone !== 'bad') setTimeout(() => dismiss(id), ms)
  }
  return { toasts, show, dismiss }
}
