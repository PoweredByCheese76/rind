<script setup lang="ts">
// Nothing here yet: says what would be here, and offers the way to add it (the slot).
// `first` is an app's first visit, with the whole page to itself: what the app
// does for them, and the one thing to do next.
defineProps<{ title: string, text?: string, first?: boolean }>()
defineSlots<{ default?: () => unknown }>()
const { cheese } = useAppConfig()
</script>

<template>
  <div class="cheese-empty" :class="{ 'is-first': first }">
    <CheeseBadge v-if="first" :motif="cheese.motif" color="var(--cheese-accent)" :size="56" aria-hidden="true" />
    <component :is="first ? 'h1' : 'strong'">{{ title }}</component>
    <p v-if="text">{{ text }}</p>
    <div v-if="$slots.default" class="ch-empty-actions"><slot /></div>
  </div>
</template>

<style scoped>
.cheese-empty { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; padding: 24px 16px; font: var(--cheese-text)/1.5 var(--cheese-font-body); }
strong { color: var(--cheese-ink); font-weight: 600; }
p { max-width: 56ch; margin: 0; color: var(--cheese-quiet); font-size: var(--cheese-text-small); }
.ch-empty-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.is-first { align-items: center; gap: 8px; max-width: 440px; margin: 0 auto; padding: 64px 16px; text-align: center; }
.is-first .ch-empty-actions { justify-content: center; }
.is-first p { font-size: var(--cheese-text); text-wrap: pretty; }
h1 { margin: 8px 0 0; color: var(--cheese-ink); font: 600 26px/1.15 var(--cheese-font-display); letter-spacing: normal; text-wrap: balance; }
</style>
