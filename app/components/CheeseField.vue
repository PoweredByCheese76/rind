<script setup lang="ts">
// A labelled text box, with its hint and its error tied to it for screen
// readers. `multiline` makes it a text area. Other attributes (type, name,
// autocomplete, required…) go to the input. For another kind of control, put
// it in the slot and bind what the slot gives: <template #default="{ id, describedby }">.
defineOptions({ inheritAttrs: false })
defineProps<{ label: string, hint?: string, error?: string, multiline?: boolean }>()
defineSlots<{ default?: (bind: { id: string, describedby: string | undefined, invalid: boolean }) => unknown }>()
const model = defineModel<string | number | null>()
const id = useId()
</script>

<template>
  <div class="cheese-field" :class="{ 'has-error': error }">
    <label :for="id">{{ label }}</label>
    <slot :id="id" :describedby="error || hint ? `${id}-note` : undefined" :invalid="!!error">
      <textarea v-if="multiline" :id="id" v-model="model" rows="4" v-bind="$attrs" :aria-describedby="error || hint ? `${id}-note` : undefined" :aria-invalid="!!error || undefined" />
      <input v-else :id="id" v-model="model" v-bind="$attrs" :aria-describedby="error || hint ? `${id}-note` : undefined" :aria-invalid="!!error || undefined">
    </slot>
    <p v-if="error || hint" :id="`${id}-note`" :role="error ? 'alert' : undefined">{{ error || hint }}</p>
  </div>
</template>

<style scoped>
.cheese-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; font: var(--cheese-text)/1.5 var(--cheese-font-body); }
label { color: var(--cheese-ink); font-size: var(--cheese-text-small); font-weight: 600; }
input, textarea {
  box-sizing: border-box; width: 100%; min-height: var(--cheese-control); margin: 0; padding: 0 12px;
  font: inherit; color: var(--cheese-ink); background: var(--cheese-paper); border: 1px solid color-mix(in srgb, var(--cheese-quiet) 70%, var(--cheese-paper)); border-radius: var(--cheese-radius);
}
textarea { padding-block: 8px; resize: vertical; }
input:focus-visible, textarea:focus-visible { outline: 2px solid var(--cheese-accent); outline-offset: 1px; }
p { margin: 0; color: var(--cheese-quiet); font-size: var(--cheese-text-small); }
.has-error input, .has-error textarea { border-color: var(--cheese-bad); }
.has-error p { color: var(--cheese-bad); }
/* Under 16px, iPhones zoom the page when a box is tapped. */
@media (pointer: coarse) { input, textarea { font-size: 16px; } }
</style>
