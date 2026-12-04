<script setup lang="ts">
// The family, folded into the app's own header: the Powered by Cheese mark,
// which opens a pull-down with the way home, every app in the family, the
// shared Terms, Privacy, Content policy and Contact pages, and the account
// slot (CheeseSignIn, or whatever the app puts there). It replaces
// CheeseBar: an app places it at the start of its header, so each app has
// one header instead of two stacked bars.
//   <CheeseMenu><template #account><CheeseSignIn ... /></template></CheeseMenu>
// `align` picks the side the pull-down lines up with ('start' by default,
// for a menu at the left of a header). `label` shows "Powered by Cheese"
// beside the mark, for a header with room (the home site).
import { LEGAL_LINKS } from '../utils/family'

const props = withDefaults(defineProps<{ align?: 'start' | 'end', label?: boolean }>(), { align: 'start', label: false })
const { cheese } = useAppConfig()
const dark = useCheeseDark()
const open = ref(false)
const root = ref<HTMLElement>()
const panel = ref<HTMLElement>()
const id = useId()
const slots = useSlots()
// The pull-down is moved to <body> and placed under the mark, so an app
// header's overflow, stacking or backdrop blur can never clip or cover it.
const place = ref<Record<string, string>>({})
function measure() {
  const r = root.value?.getBoundingClientRect()
  if (!r) return
  const side: Record<string, string> = props.align === 'end'
    ? { right: `${Math.max(8, Math.round(innerWidth - r.right))}px` }
    : { left: `${Math.max(8, Math.round(r.left))}px` }
  // Below the mark, unless it sits low on the screen (a sidebar's foot, a
  // phone's bottom sheet) with more room above.
  const below = innerHeight - r.bottom - 14
  const above = r.top - 14
  place.value = below >= 360 || below >= above
    ? { ...side, top: `${Math.round(r.bottom + 6)}px`, maxHeight: `${Math.round(below)}px` }
    : { ...side, bottom: `${Math.round(innerHeight - r.top + 6)}px`, maxHeight: `${Math.round(above)}px` }
}
watch(open, (o) => { if (o) measure() })

function onDocument(e: Event) {
  const t = e.target as Node
  if (open.value && !root.value?.contains(t) && !panel.value?.contains(t)) open.value = false
}
function onResize() { if (open.value) measure() }
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && open.value) {
    open.value = false
    root.value?.querySelector('button')?.focus()
  }
}
// A link or button inside the pull-down (an app's own account link) closes it.
function onPanelClick(e: Event) {
  if ((e.target as Element).closest('a, button')) open.value = false
}
onMounted(() => {
  document.addEventListener('click', onDocument)
  document.addEventListener('keydown', onKey)
  addEventListener('resize', onResize)
  addEventListener('scroll', onResize, true)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', onDocument)
  document.removeEventListener('keydown', onKey)
  removeEventListener('resize', onResize)
  removeEventListener('scroll', onResize, true)
})
defineExpose({ open })
</script>

<template>
  <div ref="root" class="cheese-menu" :class="{ 'cheese-dark': dark }">
    <button
      type="button" class="trigger" :aria-expanded="open" :aria-controls="id"
      aria-label="Powered by Cheese: all apps" title="Powered by Cheese: all apps" @click="open = !open"
    >
      <CheeseMark :size="20" />
      <span v-if="props.label" class="label">Powered by Cheese</span>
      <svg class="chev" viewBox="0 0 10 10" width="10" height="10" aria-hidden="true"><path d="M2 3.5 5 6.5 8 3.5" /></svg>
    </button>
    <ClientOnly>
      <Teleport to="body">
        <div
          v-if="open" :id="id" ref="panel" class="cheese-menu-panel" :class="{ 'cheese-dark': dark }"
          :style="place" @click="onPanelClick"
        >
          <a class="home" :href="cheese.home">
            <CheeseMark :size="16" />
            <span>Powered by Cheese</span>
          </a>
          <p class="head">All apps</p>
          <CheeseAppList :dark="dark" />
          <nav class="legal" aria-label="Powered by Cheese policies">
            <a v-for="l in LEGAL_LINKS" :key="l.path" :href="`${cheese.home}${l.path}`">{{ l.label }}</a>
          </nav>
          <div v-if="slots.account" class="account">
            <slot name="account" />
          </div>
        </div>
      </Teleport>
    </ClientOnly>
  </div>
</template>

<style scoped>
.cheese-menu { position: relative; flex: none; font: 500 13px/1.4 var(--cheese-font-body); }
.trigger {
  display: flex; align-items: center; gap: 5px; height: 32px; padding: 0 7px; margin: 0;
  font: inherit; color: var(--cheese-gold); background: none; border: 1px solid transparent; border-radius: 8px; cursor: pointer;
}
.trigger:hover, .trigger[aria-expanded="true"] { border-color: var(--cheese-rule); background: var(--cheese-hover); }
.label { font-size: 11.5px; font-weight: 600; letter-spacing: .05em; text-transform: uppercase; }
.chev path { fill: none; stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; }
.trigger[aria-expanded="true"] .chev { transform: rotate(180deg); }
.cheese-menu-panel {
  position: fixed; z-index: 2147483000; box-sizing: border-box;
  width: 260px; max-width: calc(100vw - 16px); overflow-y: auto; padding: 6px; text-align: left;
  font: 500 13px/1.4 var(--cheese-font-body);
  background: var(--cheese-paper); color: var(--cheese-ink); border: 1px solid var(--cheese-rule); border-radius: 12px;
  box-shadow: 0 10px 30px rgb(0 0 0 / .18);
}
.home { display: flex; align-items: center; gap: 8px; padding: 8px; border-radius: 8px; color: var(--cheese-gold); text-decoration: none; font-size: 11.5px; font-weight: 600; letter-spacing: .05em; text-transform: uppercase; }
.home:hover { background: var(--cheese-hover); }
.head { margin: 4px 8px 2px; padding-top: 6px; border-top: 1px solid var(--cheese-rule); color: var(--cheese-quiet); font-size: 11px; letter-spacing: .06em; text-transform: uppercase; }
.legal { display: flex; flex-wrap: wrap; gap: 2px 12px; margin-top: 4px; padding: 8px 8px 4px; border-top: 1px solid var(--cheese-rule); font-size: 12px; }
.legal a { color: var(--cheese-quiet); text-decoration: none; }
.legal a:hover { color: var(--cheese-ink); text-decoration: underline; }
.account { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 4px; padding: 8px 8px 4px; border-top: 1px solid var(--cheese-rule); }
/* The pull-down has room for CheeseSignIn's full label, even on a phone. */
.account :deep(.long) { display: inline; }
.account :deep(.short) { display: none; }
button:focus-visible, a:focus-visible { outline: 2px solid var(--cheese-gold); outline-offset: 2px; }
/* Apple's HIG: 44x44pt touch targets on touch screens. */
@media (pointer: coarse) {
  .trigger { box-sizing: border-box; min-width: 44px; height: 44px; justify-content: center; }
  .home { box-sizing: border-box; min-height: 44px; }
  .legal { row-gap: 0; padding-top: 0; padding-bottom: 0; }
  .legal a { display: inline-flex; align-items: center; box-sizing: border-box; min-width: 44px; min-height: 44px; }
}
</style>
