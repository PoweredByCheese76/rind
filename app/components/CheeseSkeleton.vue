<script setup lang="ts">
// The shape of what is loading, so the page doesn't jump when it comes and
// nobody looks at a blank one. `rows` is a list, `cards` a grid of cards,
// `chart` one block; `label` is what a screen reader hears.
withDefaults(defineProps<{ kind?: 'rows' | 'cards' | 'chart', count?: number, label?: string }>(), { kind: 'rows', count: 4, label: 'Loading' })
</script>

<template>
  <div class="cheese-skeleton" :class="`is-${kind}`" role="status">
    <span class="ch-sr">{{ label }}…</span>
    <template v-if="kind === 'chart'"><div class="ch-block" /></template>
    <div v-for="n in count" v-else :key="n" class="ch-item" aria-hidden="true">
      <i class="ch-block" /><span><b :style="{ width: `${[72, 54, 64, 48][n % 4]}%` }" /><b class="ch-short" /></span>
    </div>
  </div>
</template>

<style scoped>
.cheese-skeleton { --ch-shade: color-mix(in srgb, var(--cheese-ink) 9%, transparent); animation: ch-breathe 1.6s ease-in-out infinite; }
.ch-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.ch-item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; }
.is-rows .ch-item + .ch-item { border-top: 1px solid var(--cheese-rule); }
.ch-block { display: block; flex: none; width: 40px; height: 40px; border-radius: var(--cheese-radius); background: var(--ch-shade); }
span:not(.ch-sr) { flex: 1; display: grid; gap: 8px; }
b { display: block; height: 12px; border-radius: 6px; background: var(--ch-shade); }
.ch-short { width: 32%; height: 10px; }
.is-cards { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr)); }
.is-cards .ch-item { flex-direction: column; align-items: stretch; padding: 0 0 16px; border: 1px solid var(--cheese-rule); border-radius: var(--cheese-radius-card); overflow: hidden; }
.is-cards .ch-block { width: auto; height: 120px; border-radius: 0; }
.is-cards span:not(.ch-sr) { padding: 0 16px; }
.is-chart .ch-block { width: auto; height: 240px; }
@keyframes ch-breathe { 50% { opacity: .5; } }
@media (prefers-reduced-motion: reduce) { .cheese-skeleton { animation: none; } }
</style>
