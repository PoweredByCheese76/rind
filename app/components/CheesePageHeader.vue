<script setup lang="ts">
// The top of every page: its title on the left, with a quiet line under it,
// and the page's one primary action on the right.
defineProps<{ title: string, lede?: string }>()
defineSlots<{ default?: () => unknown, lede?: () => unknown }>()
</script>

<template>
  <header class="cheese-page-header">
    <div class="ch-page-titles">
      <h1>{{ title }}</h1>
      <p v-if="lede || $slots.lede"><slot name="lede">{{ lede }}</slot></p>
    </div>
    <div v-if="$slots.default" class="ch-page-actions"><slot /></div>
  </header>
</template>

<style scoped>
.cheese-page-header { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 12px 16px; margin: 0 0 20px; }
.ch-page-titles { flex: 1 1 240px; min-width: 0; }
h1 { margin: 0; color: var(--cheese-ink); font: 600 var(--cheese-title)/1.15 var(--cheese-font-display); letter-spacing: normal; text-wrap: balance; overflow-wrap: anywhere; }
p { margin: 4px 0 0; color: var(--cheese-quiet); font: var(--cheese-text-small)/1.45 var(--cheese-font-body); }
.ch-page-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-left: auto; }
</style>
