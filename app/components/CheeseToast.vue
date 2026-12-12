<script setup lang="ts">
// Where useCheeseToast's messages show: one per app, in its layout. The region
// is always there, so a screen reader hears each message as it arrives.
import type { CheeseToastMessage } from '../composables/useCheeseToast'

const { toasts, dismiss } = useCheeseToast()
function act(t: CheeseToastMessage) {
  dismiss(t.id)
  t.action?.run()
}
</script>

<template>
  <div class="cheese-toasts" role="status" aria-live="polite">
    <div v-for="t in toasts" :key="t.id" class="ch-toast" :class="`is-${t.tone}`">
      <span>{{ t.text }}</span>
      <button v-if="t.action" type="button" class="ch-act" @click="act(t)">{{ t.action.label }}</button>
      <button type="button" aria-label="Dismiss" @click="dismiss(t.id)">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </div>
  </div>
</template>

<style scoped>
.cheese-toasts { position: fixed; z-index: 2147482000; right: 16px; bottom: calc(16px + max(var(--cheese-foot), env(safe-area-inset-bottom, 0px))); display: flex; flex-direction: column; gap: 8px; width: min(360px, calc(100vw - 32px)); pointer-events: none; }
.ch-toast { display: flex; align-items: center; gap: 8px; padding: 4px 4px 4px 16px; color: var(--cheese-ink); background: var(--cheese-paper); border: 1px solid var(--cheese-rule); border-left: 4px solid var(--cheese-accent); border-radius: var(--cheese-radius); box-shadow: 0 8px 24px rgb(0 0 0 / .18); font: var(--cheese-text-small)/1.4 var(--cheese-font-body); pointer-events: auto; }
.ch-toast.is-good { border-left-color: var(--cheese-good); }
.ch-toast.is-bad { border-left-color: var(--cheese-bad); }
span { flex: 1; min-width: 0; padding-block: 6px; overflow-wrap: anywhere; }
button { display: grid; place-items: center; flex: none; width: var(--cheese-control); height: var(--cheese-control); margin: 0; padding: 0; color: var(--cheese-quiet); background: none; border: 0; border-radius: var(--cheese-radius); cursor: pointer; }
.ch-act { width: auto; padding: 0 12px; color: var(--cheese-accent); font: 600 var(--cheese-text-small)/1 var(--cheese-font-body); }
button:hover { color: var(--cheese-ink); background: var(--cheese-hover); }
button:focus-visible { outline: 2px solid var(--cheese-accent); outline-offset: -2px; }
svg { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
</style>
