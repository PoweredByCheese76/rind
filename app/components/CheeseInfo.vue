<script setup lang="ts">
// An explanation that isn't in the way: one line with an ⓘ that opens to the rest.
withDefaults(defineProps<{ label?: string }>(), { label: 'How this works' })
</script>

<template>
  <details class="cheese-info">
    <summary>
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8v.01" /></svg>{{ label }}
    </summary>
    <div class="ch-info-body"><slot /></div>
  </details>
</template>

<style scoped>
.cheese-info { color: var(--cheese-quiet); font: var(--cheese-text-small)/1.5 var(--cheese-font-body); }
summary { display: inline-flex; align-items: center; gap: 6px; min-height: var(--cheese-control); color: var(--cheese-accent); border-radius: var(--cheese-radius); list-style: none; cursor: pointer; }
summary::-webkit-details-marker { display: none; }
summary:focus-visible { outline: 2px solid var(--cheese-accent); outline-offset: 2px; }
svg { flex: none; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; }
.ch-info-body { max-width: 68ch; padding-bottom: 12px; }
</style>
