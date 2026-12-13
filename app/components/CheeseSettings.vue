<script setup lang="ts">
// An app's settings, the way Chartbench has them (G, 2026-12-10: "I want all
// of the 'app settings' screens to behave like the one in chartbench"):
//
// - a panel over the page the person is on, which is just as it was when the
//   panel closes; ✕, Escape or a click outside closes it;
// - the app's sections down the left (along the top on a phone), the chosen
//   one beside them, one at a time;
// - every control takes effect as it changes: there is no Save button.
//
// The app lists its sections and fills each one's slot (named by its id), or
// uses the default slot, which is given `section`. useCheeseSettings opens it;
// so does a link with `?settings=<section>` (and `#<id>` to scroll to a part of
// it), from any page, which is how an app's old /settings links keep working.
// It's a positioned layer, not a <dialog>: an app's own dialogs (z-index 100
// and up) open above it.
export interface CheeseSettingsSection {
  id: string
  label: string
  /** A dot beside the label: something there needs a look. */
  dot?: 'warn' | 'bad' | null
}
const props = withDefaults(defineProps<{ sections: CheeseSettingsSection[], title?: string }>(), { title: 'Settings' })
const emit = defineEmits<{ open: [section: string], close: [] }>()
defineSlots<Record<string, (scope: { section: string }) => unknown>>()

const { state, close } = useCheeseSettings()
const route = useRoute()
const id = useId()
const panel = ref<HTMLElement>()
const main = ref<HTMLElement>()
const nav = ref<HTMLElement>()

const current = computed(() => {
  const s = state.value.section
  if (s === null) return null
  return props.sections.some(x => x.id === s) ? s : (props.sections[0]?.id ?? null)
})
const label = computed(() => props.sections.find(s => s.id === current.value)?.label ?? '')

function pick(section: string) {
  state.value = { section, anchor: null }
}

// The URL says what's open, so a reload or a shared link lands in the same place.
// history.replaceState and not the router: the page underneath doesn't re-render.
function writeUrl(section: string | null) {
  if (!import.meta.client) return
  const url = new URL(window.location.href)
  if ((url.searchParams.get('settings') ?? null) === section) return
  if (section === null) url.searchParams.delete('settings')
  else url.searchParams.set('settings', section)
  window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash)
}
function readUrl() {
  const asked = route.query.settings
  if (typeof asked !== 'string') return
  const anchor = route.hash ? decodeURIComponent(route.hash.slice(1)) : null
  state.value = { section: asked, anchor }
}

let before: Element | null = null
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && !e.defaultPrevented) {
    e.preventDefault()
    close()
    return
  }
  // Keep Tab inside the panel while it's open.
  if (e.key !== 'Tab' || !panel.value) return
  const focusable = [...panel.value.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
    .filter(el => el.offsetParent !== null)
  const first = focusable[0]
  const last = focusable.at(-1)
  if (!first || !last) return
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
}

/** On a phone the sections are a strip that scrolls sideways: the chosen one is brought to its middle. */
async function showCurrent() {
  await nextTick()
  const strip = nav.value
  const on = strip?.querySelector<HTMLElement>('[aria-current]')
  if (strip && on) strip.scrollLeft = on.offsetLeft - strip.offsetLeft - (strip.clientWidth - on.offsetWidth) / 2
}

async function showAnchor() {
  const anchor = state.value.anchor
  await nextTick()
  if (anchor) {
    // A section that loads what it shows renders its parts a moment later.
    for (let tries = 0; tries < 20; tries++) {
      const el = main.value?.querySelector<HTMLElement>(`[id="${CSS.escape(anchor)}"]`)
      if (el) {
        el.scrollIntoView({ block: 'start' })
        return
      }
      await new Promise(r => setTimeout(r, 100))
    }
  }
  else main.value?.scrollTo?.({ top: 0 })
}

watch(current, async (now, was) => {
  if (!import.meta.client) return
  writeUrl(now)
  if (now !== null && was === null) {
    before = document.activeElement
    document.documentElement.classList.add('cheese-settings-open')
    emit('open', now)
    await nextTick()
    panel.value?.focus()
  }
  if (now === null && was !== null) {
    document.documentElement.classList.remove('cheese-settings-open')
    emit('close')
    if (before instanceof HTMLElement && before.isConnected) before.focus()
    before = null
  }
  if (now !== null) {
    showAnchor()
    showCurrent()
  }
})
// Every move of the app's router: one to an address with ?settings=… opens
// the panel there; any other (another page, or this one without it) closes it.
// The panel's own changes to the address go around the router, so they don't come here.
watch(() => route.fullPath, () => {
  if (typeof route.query.settings === 'string') readUrl()
  else if (state.value.section !== null) close()
})
onMounted(readUrl)
// Gone with the page around it (signed out, say): closed, so it doesn't come back by itself.
onBeforeUnmount(() => {
  document.documentElement.classList.remove('cheese-settings-open')
  close()
})
</script>

<template>
  <!-- v-if outside the Teleport: the server renders the same empty comment the browser starts from (a server-rendered Teleport to body doesn't hydrate). -->
  <Teleport v-if="current !== null" to="body">
    <div class="cheese-settings" @mousedown.self="close()">
      <div ref="panel" class="ch-panel" role="dialog" aria-modal="true" tabindex="-1" :aria-labelledby="`${id}-title`" @keydown="onKey">
        <header class="ch-head">
          <h2 :id="`${id}-title`">{{ title }}</h2>
          <button type="button" class="ch-close" aria-label="Close" @click="close()">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </header>
        <div class="ch-body">
          <nav ref="nav" class="ch-nav" :aria-label="`${title} sections`">
            <button
              v-for="s in sections" :key="s.id" type="button"
              :aria-current="s.id === current ? 'true' : undefined" :data-section="s.id" @click="pick(s.id)"
            >
              <span>{{ s.label }}</span><span v-if="s.dot" class="ch-dot" :class="s.dot" aria-label="Needs a look" />
            </button>
          </nav>
          <section ref="main" class="ch-main" :aria-label="label" :data-section="current">
            <!-- A section may load what it shows (an async setup): it appears when ready. -->
            <Suspense :key="current">
              <div class="ch-section">
                <slot v-if="$slots[current]" :name="current" :section="current" />
                <slot v-else :section="current" />
              </div>
            </Suspense>
          </section>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.cheese-settings { position: fixed; inset: 0; z-index: 90; display: flex; align-items: center; justify-content: center; box-sizing: border-box; padding: 16px max(16px, env(safe-area-inset-right, 0px)) 16px max(16px, env(safe-area-inset-left, 0px)); background: rgb(0 0 0 / .45); }
.ch-panel { box-sizing: border-box; display: flex; flex-direction: column; width: min(880px, 100%); height: min(640px, 90vh); height: min(640px, 90dvh); color: var(--cheese-ink); background: var(--cheese-paper); border: 1px solid var(--cheese-rule); border-radius: var(--cheese-radius-card); box-shadow: 0 16px 48px rgb(0 0 0 / .24); font: var(--cheese-text)/1.5 var(--cheese-font-body); overflow: hidden; }
.ch-panel:focus { outline: none; }
.ch-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 8px 8px 20px; }
h2 { margin: 0; font: 600 18px/1.3 var(--cheese-font-body); }
.ch-close { display: grid; place-items: center; width: var(--cheese-control); height: var(--cheese-control); margin: 0; padding: 0; color: var(--cheese-quiet); background: none; border: 0; border-radius: var(--cheese-radius); cursor: pointer; }
.ch-close:hover { color: var(--cheese-ink); background: var(--cheese-hover); }
svg { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
.ch-body { flex: 1; min-height: 0; display: flex; border-top: 1px solid var(--cheese-rule); }
.ch-nav { box-sizing: border-box; flex: none; display: flex; flex-direction: column; gap: 2px; width: 190px; padding: 8px 0; overflow-y: auto; border-right: 1px solid var(--cheese-rule); }
.ch-nav button { box-sizing: border-box; display: flex; align-items: center; justify-content: space-between; gap: 6px; min-height: var(--cheese-control); margin: 0; padding: 6px 16px; text-align: left; color: var(--cheese-quiet); background: none; border: 0; border-left: 2px solid transparent; font: 600 var(--cheese-text-small)/1.3 var(--cheese-font-body); cursor: pointer; }
.ch-nav button:hover { color: var(--cheese-ink); background: var(--cheese-hover); }
.ch-nav button[aria-current="true"] { color: var(--cheese-ink); background: var(--cheese-hover); border-left-color: var(--cheese-accent); }
.ch-nav button:focus-visible, .ch-close:focus-visible { outline: 2px solid var(--cheese-accent); outline-offset: -2px; }
.ch-dot { flex: none; width: 8px; height: 8px; border-radius: 50%; background: var(--cheese-warn); }
.ch-dot.bad { background: var(--cheese-bad); }
.ch-main { flex: 1; min-width: 0; overflow-y: auto; padding: 16px 20px 24px; overscroll-behavior: contain; }

/* A phone: the panel is a sheet that fills the screen, the sections a strip along its top. */
@media (max-width: 640px) {
  .cheese-settings { align-items: flex-end; padding: max(40px, env(safe-area-inset-top)) 0 0; }
  .ch-panel { width: 100%; height: 100%; border-width: 1px 0 0; border-radius: var(--cheese-radius-card) var(--cheese-radius-card) 0 0; }
  .ch-body { flex-direction: column; }
  .ch-nav { flex-direction: row; width: auto; padding: 0 8px; overflow-x: auto; overflow-y: hidden; scrollbar-width: none; border-right: 0; border-bottom: 1px solid var(--cheese-rule); }
  .ch-nav button { flex: none; padding: 6px 12px; border-left: 0; border-bottom: 2px solid transparent; background: none; }
  .ch-nav button[aria-current="true"] { background: none; border-bottom-color: var(--cheese-accent); }
  .ch-main { padding: 12px 16px calc(24px + env(safe-area-inset-bottom)); }
}
@media (pointer: coarse) { .ch-nav button, .ch-close { min-height: 44px; min-width: 44px; } }
</style>

<style>
/* The page underneath stays put while the panel is open. */
html.cheese-settings-open { overflow: hidden; }
</style>
