<script setup lang="ts">
// The browser's own pull-down, labelled and sized like CheeseField. The
// options are <option>s in the slot, or `options`.
defineOptions({ inheritAttrs: false })
defineProps<{ label: string, hint?: string, error?: string, options?: { value: string | number, label: string }[] }>()
const model = defineModel<string | number | null>()
</script>

<template>
  <CheeseField v-slot="{ id, describedby, invalid }" :label="label" :hint="hint" :error="error">
    <select :id="id" v-model="model" class="cheese-select" v-bind="$attrs" :aria-describedby="describedby" :aria-invalid="invalid || undefined">
      <slot><option v-for="o in options" :key="o.value" :value="o.value">{{ o.label }}</option></slot>
    </select>
  </CheeseField>
</template>

<style scoped>
.cheese-select {
  /* height: Safari ignores a select's min-height. */
  box-sizing: border-box; width: 100%; height: var(--cheese-control); margin: 0; padding: 0 8px;
  font: inherit; color: var(--cheese-ink); background: var(--cheese-paper); border: 1px solid color-mix(in srgb, var(--cheese-quiet) 70%, var(--cheese-paper)); border-radius: var(--cheese-radius);
}
.cheese-select[aria-invalid] { border-color: var(--cheese-bad); }
.cheese-select:focus-visible { outline: 2px solid var(--cheese-accent); outline-offset: 1px; }
@media (pointer: coarse) { .cheese-select { font-size: 16px; } }
</style>
