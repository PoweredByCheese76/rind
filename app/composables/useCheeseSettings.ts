export interface CheeseSettingsState {
  /** The section showing, '' for the first one, null when the panel is closed. */
  section: string | null
  /** An element in that section to scroll to once it shows (its id). */
  anchor: string | null
}

/**
 * The app's settings panel (<CheeseSettings>), the same in every app (G,
 * 2026-12-10: "I want all of the 'app settings' screens to behave like the
 * one in chartbench"). `open()` shows it over the page the person is on, at
 * `section` (else the first) and scrolled to `anchor`; `close()` puts it away.
 * The account menu's App Settings calls `open()` when the app passes
 * `settings` and `@settings="openCheeseSettings()"`.
 */
export function useCheeseSettings() {
  const state = useState<CheeseSettingsState>('cheese-settings', () => ({ section: null, anchor: null }))
  return {
    state,
    isOpen: computed(() => state.value.section !== null),
    open: (section = '', anchor: string | null = null) => { state.value = { section, anchor } },
    close: () => { state.value = { section: null, anchor: null } },
  }
}

/** Shows the app's settings panel: `@settings="openCheeseSettings()"` on the bar. */
export function openCheeseSettings(section = '', anchor: string | null = null) {
  useCheeseSettings().open(section, anchor)
}
