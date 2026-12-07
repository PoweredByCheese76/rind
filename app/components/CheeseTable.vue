<script setup lang="ts">
// The family's table look around ordinary <thead>/<tbody> rows. It scrolls
// sideways inside itself on a narrow screen, never the page. Give a column of
// numbers class="num" on its cells.
defineProps<{ label: string }>()
</script>

<template>
  <div class="cheese-table" role="region" :aria-label="label" tabindex="0"><table><slot /></table></div>
</template>

<style scoped>
/* relative: visually hidden text in a cell then scrolls with the table rather than widening the page. */
.cheese-table { position: relative; overflow-x: auto; }
.cheese-table:focus-visible { outline: 2px solid var(--cheese-accent); outline-offset: -2px; }
table { width: 100%; border-collapse: collapse; color: var(--cheese-ink); font: var(--cheese-text-small)/1.45 var(--cheese-font-body); }
table :deep(th) { padding: 8px 16px; color: var(--cheese-quiet); font-size: 12px; font-weight: 600; text-align: left; white-space: nowrap; border-bottom: 1px solid var(--cheese-rule); }
table :deep(td) { padding: 10px 16px; text-align: left; vertical-align: top; border-bottom: 1px solid var(--cheese-rule); }
table :deep(tbody tr:last-child td) { border-bottom: 0; }
table :deep(.num) { font-variant-numeric: tabular-nums; text-align: right; white-space: nowrap; }
</style>
