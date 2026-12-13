<script setup lang="ts">
// A button that opens a panel under it: the frame the top bar's app grid
// and account menu share. The panel is moved to <body> and placed against
// the button, so an app header's overflow, stacking or backdrop blur can
// never clip or cover it. `align` is the edge of the button it lines up with.
const props = withDefaults(defineProps<{ align?: 'start' | 'end', label: string, width?: number }>(), { align: 'start', width: 300 })
const dark = useCheeseDark()
const open = ref(false)
const root = ref<HTMLElement>()
const panel = ref<HTMLElement>()
const id = useId()
const place = ref<Record<string, string>>({})
function measure() {
  const r = root.value?.getBoundingClientRect()
  if (!r) return
  const side: Record<string, string> = props.align === 'end'
    ? { right: `${Math.max(8, Math.round(innerWidth - r.right))}px` }
    : { left: `${Math.max(8, Math.round(r.left))}px` }
  // Below the button, unless it sits low on the screen with more room above.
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
// A link, or a button not marked data-keep-open, closes the panel.
function onPanelClick(e: Event) {
  const hit = (e.target as Element).closest('a, button')
  if (hit && !hit.hasAttribute('data-keep-open')) open.value = false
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
  <div ref="root" class="cheese-popover" :class="{ 'cheese-dark': dark }">
    <button
      type="button" class="ch-trigger" :aria-expanded="open" :aria-controls="id"
      :aria-label="label" :title="label" @click="open = !open"
    >
      <slot name="trigger" :open="open" />
    </button>
    <ClientOnly>
      <Teleport to="body">
        <!-- On a touch screen, a tap outside only closes the panel: it never also presses what is under it. -->
        <div v-if="open" class="ch-outside" @click="open = false" />
        <div
          v-if="open" :id="id" ref="panel" class="cheese-popover-panel" :class="{ 'cheese-dark': dark }"
          :style="{ ...place, width: `${width}px` }" @click="onPanelClick"
        >
          <slot :dark="dark" />
        </div>
      </Teleport>
    </ClientOnly>
  </div>
</template>

<style scoped>
.cheese-popover { position: relative; flex: none; display: flex; }
.ch-trigger {
  box-sizing: border-box; display: flex; align-items: center; justify-content: center; min-width: 40px; height: 40px; padding: 0; margin: 0;
  font: inherit; color: var(--cheese-gold); background: none; border: 0; border-radius: 10px; cursor: pointer;
}
.ch-trigger:hover, .ch-trigger[aria-expanded="true"] { background: var(--cheese-hover); }
.ch-trigger:focus-visible { outline: 2px solid var(--cheese-gold); outline-offset: 2px; }
.ch-outside { display: none; }
.cheese-popover-panel {
  position: fixed; z-index: 2147483000; box-sizing: border-box;
  max-width: calc(100vw - 16px); overflow-y: auto; overscroll-behavior: contain; padding: 8px; text-align: left;
  font: 500 14px/1.4 var(--cheese-font-body);
  background: var(--cheese-paper); color: var(--cheese-ink); border: 1px solid var(--cheese-rule); border-radius: 14px;
  box-shadow: 0 12px 32px rgb(0 0 0 / .18);
}
@media (pointer: coarse) {
  .ch-trigger { min-width: 44px; height: 44px; }
  .ch-outside { display: block; position: fixed; inset: 0; z-index: 2147483000; }
}
</style>
