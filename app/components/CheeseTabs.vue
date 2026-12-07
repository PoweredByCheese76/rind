<script setup lang="ts">
// Tabs within a page: v-model is the chosen one's id, the slot its panel.
// Arrow keys, Home and End move between them (WAI-ARIA's tabs pattern).
const props = defineProps<{ tabs: { id: string, label: string }[], label: string }>()
const model = defineModel<string>({ required: true })
const id = useId()
const list = ref<HTMLElement>()
function onKey(e: KeyboardEvent) {
  const at = props.tabs.findIndex(t => t.id === model.value)
  const last = props.tabs.length - 1
  const next = { ArrowRight: at === last ? 0 : at + 1, ArrowLeft: at <= 0 ? last : at - 1, Home: 0, End: last }[e.key]
  const tab = next === undefined ? undefined : props.tabs[next]
  if (!tab) return
  e.preventDefault()
  model.value = tab.id
  nextTick(() => list.value?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus())
}
</script>

<template>
  <div class="cheese-tabs">
    <div ref="list" class="ch-tablist" role="tablist" :aria-label="label" @keydown="onKey">
      <button
        v-for="t in tabs" :id="`${id}-${t.id}`" :key="t.id" type="button" role="tab"
        :aria-selected="t.id === model" :aria-controls="`${id}-panel`" :tabindex="t.id === model ? 0 : -1" @click="model = t.id"
      >{{ t.label }}</button>
    </div>
    <div :id="`${id}-panel`" role="tabpanel" :aria-labelledby="`${id}-${model}`"><slot /></div>
  </div>
</template>

<style scoped>
.ch-tablist { display: flex; gap: 2px; margin-bottom: 16px; overflow-x: auto; scrollbar-width: none; border-bottom: 1px solid var(--cheese-rule); }
button { box-sizing: border-box; flex: none; min-height: var(--cheese-control); margin: 0; padding: 0 12px; font: 500 var(--cheese-text-small)/1.2 var(--cheese-font-body); color: var(--cheese-quiet); background: none; border: 0; border-radius: var(--cheese-radius) var(--cheese-radius) 0 0; cursor: pointer; }
button:hover { color: var(--cheese-ink); background: var(--cheese-hover); }
button[aria-selected="true"] { color: var(--cheese-ink); font-weight: 600; box-shadow: inset 0 -2px 0 var(--cheese-accent); }
button:focus-visible { outline: 2px solid var(--cheese-accent); outline-offset: -2px; }
</style>
