<script setup lang="ts">
// Nothing here yet: says what would be here, and offers the way to add it (the slot).
defineProps<{ title: string, text?: string }>()
defineSlots<{ default?: () => unknown }>()
</script>

<template>
  <div class="cheese-empty">
    <strong>{{ title }}</strong>
    <p v-if="text">{{ text }}</p>
    <div v-if="$slots.default" class="ch-empty-actions"><slot /></div>
  </div>
</template>

<style scoped>
.cheese-empty { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; padding: 24px 16px; font: var(--cheese-text)/1.5 var(--cheese-font-body); }
strong { color: var(--cheese-ink); font-weight: 600; }
p { max-width: 56ch; margin: 0; color: var(--cheese-quiet); font-size: var(--cheese-text-small); }
.ch-empty-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
</style>
