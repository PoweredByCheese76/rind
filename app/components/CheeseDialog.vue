<script setup lang="ts">
// A dialog on the browser's own <dialog>, which keeps focus inside, closes on
// Escape and puts focus back. v-model:open shows it; a click outside closes it
// unless `keep` (a form with something typed in it). `#actions` is the row at
// the foot, the main action last.
const props = defineProps<{ title: string, keep?: boolean }>()
defineSlots<{ default?: () => unknown, actions?: () => unknown }>()
const open = defineModel<boolean>('open', { required: true })
const el = ref<HTMLDialogElement>()
const id = useId()
function sync() {
  if (open.value && !el.value?.open) el.value?.showModal()
  else if (!open.value && el.value?.open) el.value.close()
}
onMounted(sync)
watch(open, sync, { flush: 'post' })
// The browser says `close` a moment later: by then it may have been opened again.
function onClose() {
  if (!el.value?.open) open.value = false
}
function onClick(e: MouseEvent) {
  // The dialog's own box is all padding-free content, so a click on the element itself is on the backdrop.
  if (e.target === el.value && !props.keep) open.value = false
}
</script>

<template>
  <dialog ref="el" class="cheese-dialog" :aria-labelledby="id" @close="onClose" @click="onClick">
    <div v-if="open" class="ch-dialog-box">
      <header>
        <h2 :id="id">{{ title }}</h2>
        <button type="button" aria-label="Close" @click="open = false">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </header>
      <div class="ch-dialog-body"><slot /></div>
      <footer v-if="$slots.actions"><slot name="actions" /></footer>
    </div>
  </dialog>
</template>

<style scoped>
.cheese-dialog { box-sizing: border-box; width: min(480px, calc(100vw - 32px)); max-height: calc(100dvh - 32px); margin: auto; padding: 0; overflow: auto; color: var(--cheese-ink); background: var(--cheese-paper); border: 1px solid var(--cheese-rule); border-radius: var(--cheese-radius-card); box-shadow: 0 16px 48px rgb(0 0 0 / .24); font: var(--cheese-text)/1.5 var(--cheese-font-body); }
.cheese-dialog::backdrop { background: rgb(0 0 0 / .45); }
header { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 8px 0 20px; }
h2 { margin: 0; font: 600 18px/1.3 var(--cheese-font-body); }
header button { display: grid; place-items: center; width: var(--cheese-control); height: var(--cheese-control); margin: 0; padding: 0; color: var(--cheese-quiet); background: none; border: 0; border-radius: var(--cheese-radius); cursor: pointer; }
header button:hover { color: var(--cheese-ink); background: var(--cheese-hover); }
header button:focus-visible { outline: 2px solid var(--cheese-accent); outline-offset: -2px; }
svg { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
.ch-dialog-body { padding: 8px 20px 20px; }
footer { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; padding: 12px 20px; border-top: 1px solid var(--cheese-rule); }
</style>
