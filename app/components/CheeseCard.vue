<script setup lang="ts">
// A surface for one thing. `title` gives it a heading row, with `#actions` at
// its right; `flush` drops the padding, for a list or table that reaches the edges.
withDefaults(defineProps<{ title?: string, flush?: boolean, heading?: 'h2' | 'h3' }>(), { title: undefined, heading: 'h2' })
defineSlots<{ default?: () => unknown, actions?: () => unknown }>()
</script>

<template>
  <section class="cheese-card">
    <header v-if="title || $slots.actions">
      <component :is="heading" v-if="title">{{ title }}</component>
      <div v-if="$slots.actions" class="ch-card-actions"><slot name="actions" /></div>
    </header>
    <div :class="{ 'ch-card-body': !flush }"><slot /></div>
  </section>
</template>

<style scoped>
.cheese-card { box-sizing: border-box; min-width: 0; background: var(--cheese-paper); color: var(--cheese-ink); border: 1px solid var(--cheese-rule); border-radius: var(--cheese-radius-card); overflow: clip; }
header { display: flex; align-items: center; gap: 12px; min-height: 48px; padding: 4px 16px; border-bottom: 1px solid var(--cheese-rule); }
header > :is(h2, h3) { margin: 0; font: 600 var(--cheese-text)/1.3 var(--cheese-font-body); }
.ch-card-actions { display: flex; align-items: center; gap: 8px; margin-left: auto; font-size: var(--cheese-text-small); }
.ch-card-body { padding: 16px; }
</style>
