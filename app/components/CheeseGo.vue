<script setup lang="ts">
// Go anywhere: ⌘K (Ctrl K) opens a box in every app; a few letters find a
// section of this app, a place it adds (useCheesePlaces), another app, or one
// of the family's pages, and Return goes there. In the bar of an app with
// `cheese.system`, unless it sets `cheese.go: false` for a ⌘K of its own.
import { ACCOUNT_PATH, HELP_PATH } from '../utils/family'
import { findPlaces, type CheesePlace } from '../utils/go'

const { cheese } = useAppConfig()
const open = defineModel<boolean>('open', { default: false })
const typed = ref('')
const at = ref(0)
const box = ref<HTMLInputElement>()
const list = ref<HTMLElement>()
const id = useId()
const sections = shallowRef<CheesePlace[]>([])
const sources = useCheesePlaceSources()

// Last: the family's own pages.
const family: CheesePlace[] = [
  { label: 'Powered by Cheese', to: cheese.home, kind: 'Home', words: 'home site' },
  { label: 'Cheese Settings', to: `${cheese.home}${ACCOUNT_PATH}`, kind: 'Account', words: 'appearance dark light profile account' },
  { label: 'Help', to: `${cheese.home}${HELP_PATH}${cheese.app ? `#${cheese.app}` : ''}`, kind: 'Help', words: 'privacy support contact' },
]
const places = computed(() => [...sections.value, ...sources.value.flatMap(s => toValue(s)), ...family])
const found = computed(() => findPlaces(places.value, typed.value))
watch(typed, () => { at.value = 0 })

function start() {
  // The bar's own sections, as this person sees them.
  sections.value = [...document.querySelectorAll<HTMLAnchorElement | HTMLButtonElement>('.cheese-topbar .ch-sections :is(a, button)')]
    .map(el => ({ label: el.textContent!.trim(), run: () => el.click() }))
    .filter(p => p.label)
  typed.value = ''
  at.value = 0
  open.value = true
}
function go(p?: CheesePlace) {
  if (!p) return
  open.value = false
  if (p.run) p.run()
  else if (p.to) navigateTo(p.to, { external: !p.to.startsWith('/') })
}
function move(by: number) {
  if (!found.value.length) return
  at.value = (at.value + by + found.value.length) % found.value.length
  nextTick(() => list.value?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }))
}
function onKey(e: KeyboardEvent) {
  if (e.defaultPrevented || e.isComposing || e.altKey || e.shiftKey || !(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k') return
  e.preventDefault()
  if (open.value) open.value = false
  else start()
}
onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
defineExpose({ start })
</script>

<template>
  <CheeseDialog v-model:open="open" title="Go to…" class="cheese-go">
    <!-- Its own component: the list of apps is read only once this opens. -->
    <CheeseGoApps />
    <input
      ref="box" v-model="typed" type="text" autofocus class="ch-go-box" placeholder="An app or a page" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"
      role="combobox" aria-label="Where to" aria-expanded="true" :aria-controls="id" :aria-activedescendant="found.length ? `${id}-${at}` : undefined"
      @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)" @keydown.enter.prevent="go(found[at])"
    >
    <ul :id="id" ref="list" role="listbox" aria-label="Places">
      <li v-for="(p, i) in found" :id="`${id}-${i}`" :key="`${p.kind}${p.label}${p.to}`" role="option" :aria-selected="i === at" @pointermove="at = i" @click="go(p)">
        <span>{{ p.label }}</span><small v-if="p.kind">{{ p.kind }}</small>
      </li>
    </ul>
    <p v-if="!found.length" role="status">Nothing here is called "{{ typed }}".</p>
  </CheeseDialog>
</template>

<style scoped>
.ch-go-box { box-sizing: border-box; width: 100%; min-height: max(44px, var(--cheese-control)); margin: 0; padding: 0 12px; color: var(--cheese-ink); background: var(--cheese-page); border: 1px solid var(--cheese-rule); border-radius: var(--cheese-radius); font: 16px/1.4 var(--cheese-font-body); }
.ch-go-box:focus-visible { outline: 2px solid var(--cheese-accent); outline-offset: -1px; }
ul { max-height: min(360px, 50dvh); margin: 8px -8px 0; padding: 0; overflow-y: auto; list-style: none; }
li { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: var(--cheese-control); padding: 0 12px; border-radius: var(--cheese-radius); cursor: pointer; }
li[aria-selected="true"] { background: var(--cheese-hover); box-shadow: inset 3px 0 0 var(--cheese-accent); }
small { color: var(--cheese-quiet); font-size: 13px; white-space: nowrap; }
p { margin: 12px 4px 0; color: var(--cheese-quiet); }
</style>
