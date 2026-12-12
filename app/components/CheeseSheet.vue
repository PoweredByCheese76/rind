<script setup lang="ts">
// A sheet, as Apple's apps have them: on a phone it comes up from the foot of
// the screen and is dragged by its top; on a wider screen a modal one is a
// dialog in the middle and the other kind a card down the right-hand side.
//
// - An edit form: `<CheeseSheet v-model:open title="Edit item" keep @save="save">`.
//   Listening for `save` puts Cancel and Save in its header; `saving` waits,
//   `save-disabled` holds it. `keep` (something has been typed) stops a click
//   outside, a drag or Escape from losing it: Cancel is the way out.
// - Details beside something still in use, such as a map: `:modal="false"`.
//   It starts at `detent` and rests at 'peek' (its header and a line or two),
//   'half' or 'full'; the page behind stays live.
// - Anything else: a title and ✕, as tall as what's in it.
//
// On the browser's own <dialog>: a modal one keeps focus inside, Escape closes
// it, and focus goes back where it was.
export type CheeseDetent = 'peek' | 'half' | 'full'

const props = withDefaults(defineProps<{
  title: string
  /** A quiet line under the title. */
  lede?: string
  modal?: boolean
  /** Where it can rest on a phone. Left out, a modal sheet is as tall as what's in it. */
  detents?: CheeseDetent[]
  keep?: boolean
  saveLabel?: string
  saving?: boolean
  saveDisabled?: boolean
  onSave?: () => unknown
}>(), { modal: true, lede: undefined, detents: undefined, saveLabel: 'Save', onSave: undefined })
defineSlots<{ default?: () => unknown, actions?: () => unknown }>()
const open = defineModel<boolean>('open', { required: true })
const detent = defineModel<CheeseDetent>('detent', { default: 'half' })

const el = ref<HTMLDialogElement>()
const id = useId()
const stops = computed<CheeseDetent[]>(() => props.detents ?? (props.modal ? [] : ['peek', 'half', 'full']))
const at = computed(() => stops.value.includes(detent.value) ? detent.value : stops.value[0])

function sync() {
  if (!el.value || open.value === el.value.open) return
  if (!open.value) el.value.close()
  else if (props.modal) el.value.showModal()
  else el.value.show()
}
onMounted(sync)
watch(open, sync, { flush: 'post' })
// The browser says `close` a moment later: by then it may have been opened again.
function onClose() {
  if (!el.value?.open) open.value = false
}
function onClick(e: MouseEvent) {
  // A click on the element itself, not what's in it, is on the backdrop.
  if (props.modal && e.target === el.value && !props.keep) open.value = false
}
function onKey(e: KeyboardEvent) {
  if (e.key !== 'Escape' || e.defaultPrevented) return
  // Not `cancel` alone: browsers let a second Escape through that.
  if (props.keep) e.preventDefault()
  // The browser closes a modal one on Escape; this is the other kind's.
  else if (!props.modal) open.value = false
}
/** An Android back gesture asks to close it with no key pressed. */
function onCancel(e: Event) {
  if (props.keep && e.target === el.value) e.preventDefault()
}

// Dragging, on a phone: the sheet follows the finger and settles at the nearest stop, or goes if it is let go below the lowest.
const drag = ref<{ from: number, height: number, by: number } | null>(null)
const height = (d: CheeseDetent) => d === 'full' ? innerHeight - 24 : d === 'half' ? innerHeight / 2 : 148
function onDown(e: PointerEvent) {
  if (!matchMedia('(max-width: 719px)').matches || (e.target as Element).closest('button:not(.ch-grip)')) return
  drag.value = { from: e.clientY, height: el.value!.getBoundingClientRect().height, by: 0 }
  // The grip keeps its own pointer: captured by the header, a mouse's click would go there and not step the sheet.
  ;((e.target as Element).closest('.ch-grip') ?? e.currentTarget as Element).setPointerCapture(e.pointerId)
}
function onMove(e: PointerEvent) {
  if (drag.value) drag.value.by = e.clientY - drag.value.from
}
let dragged = false
function onUp() {
  const d = drag.value
  drag.value = null
  if (!d) return
  dragged = Math.abs(d.by) > 6
  if (!dragged) return
  // The click a drag ends with, if it comes to the grip at all, comes at once.
  setTimeout(() => { dragged = false })
  const now = d.height - d.by
  const lowest = Math.min(...stops.value.map(height), d.height)
  if (now < lowest - 64 && !props.keep) open.value = false
  else if (stops.value.length) detent.value = stops.value.reduce((best, s) => Math.abs(height(s) - now) < Math.abs(height(best) - now) ? s : best)
}
/** The grip is a button too, for a keyboard or a screen reader: one stop up, then back to the lowest. */
function step() {
  if (dragged) return
  const i = stops.value.indexOf(at.value!)
  detent.value = stops.value[(i + 1) % stops.value.length]!
}
const style = computed(() => {
  const d = drag.value
  if (!d) return undefined
  return stops.value.length ? { height: `${Math.min(d.height - d.by, innerHeight - 24)}px` } : { transform: `translateY(${Math.max(0, d.by)}px)` }
})
</script>

<template>
  <dialog
    ref="el" class="cheese-sheet" :class="[modal ? 'is-modal' : 'is-beside', at && `at-${at}`, { 'is-dragging': drag }]" :style="style"
    :aria-labelledby="id" @close="onClose" @cancel="onCancel" @click="onClick" @keydown="onKey"
  >
    <div v-if="open" class="ch-sheet-box">
      <header @pointerdown="onDown" @pointermove="onMove" @pointerup="onUp" @pointercancel="drag = null">
        <button v-if="stops.length > 1" type="button" class="ch-grip" :aria-label="at === stops.at(-1) ? 'Make smaller' : 'Make larger'" @click="step"><i /></button>
        <span v-else class="ch-grip" aria-hidden="true"><i /></span>
        <div class="ch-sheet-head" :class="{ 'is-form': onSave }">
          <button v-if="onSave" type="button" class="ch-text" :disabled="saving" @click="open = false">Cancel</button>
          <div class="ch-sheet-title">
            <h2 :id="id">{{ title }}</h2>
            <p v-if="lede">{{ lede }}</p>
          </div>
          <div v-if="$slots.actions" class="ch-sheet-actions"><slot name="actions" /></div>
          <button v-if="onSave" type="button" class="ch-text ch-save" :disabled="saving || saveDisabled" :aria-busy="saving || undefined" @click="onSave()">{{ saving ? 'Saving…' : saveLabel }}</button>
          <button v-else type="button" class="ch-x" aria-label="Close" @click="open = false">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
      </header>
      <div class="ch-sheet-body"><slot /></div>
    </div>
  </dialog>
</template>

<style scoped>
.cheese-sheet { box-sizing: border-box; padding: 0; overflow: hidden; color: var(--cheese-ink); background: var(--cheese-paper); border: 1px solid var(--cheese-rule); border-radius: var(--cheese-radius-card); box-shadow: 0 16px 48px rgb(0 0 0 / .24); font: var(--cheese-text)/1.5 var(--cheese-font-body); }
.cheese-sheet[open] { display: flex; }
.cheese-sheet:focus { outline: none; }
.cheese-sheet::backdrop { background: rgb(0 0 0 / .45); }
.is-modal { width: min(520px, calc(100vw - 32px)); max-height: calc(100dvh - 32px); margin: auto; }
.is-beside { position: fixed; z-index: 85; inset: var(--cheese-sheet-top, 72px) 16px auto auto; width: 380px; max-height: calc(100dvh - var(--cheese-sheet-top, 72px) - 16px); margin: 0; }
.ch-sheet-box { display: flex; flex-direction: column; flex: 1; min-width: 0; min-height: 0; }
header { flex: none; border-bottom: 1px solid var(--cheese-rule); }
.ch-grip { display: none; }
.ch-sheet-head { display: flex; align-items: center; gap: 8px; min-height: 48px; padding: 4px 8px 4px 20px; }
.ch-sheet-title { flex: 1; min-width: 0; }
h2 { margin: 0; overflow-wrap: anywhere; font: 600 18px/1.3 var(--cheese-font-body); }
p { margin: 0; color: var(--cheese-quiet); font-size: var(--cheese-text-small); }
.ch-sheet-actions { display: flex; align-items: center; gap: 4px; flex: none; }
/* Cancel, title, Save: the title in the middle, as iPhone sheets have it. */
.is-form { display: grid; grid-template-columns: 1fr auto 1fr; padding: 4px 8px; }
.is-form .ch-sheet-title { text-align: center; }
.is-form h2 { font-size: 17px; }
.is-form .ch-text:first-child { justify-self: start; }
.is-form .ch-save { justify-self: end; }
button { margin: 0; font: inherit; background: none; border: 0; border-radius: var(--cheese-radius); cursor: pointer; }
.ch-text { min-height: var(--cheese-control); padding: 0 12px; color: var(--cheese-accent); white-space: nowrap; }
.ch-save { font-weight: 600; }
.ch-text:disabled { color: var(--cheese-quiet); cursor: default; }
.ch-x { display: grid; place-items: center; flex: none; width: var(--cheese-control); height: var(--cheese-control); padding: 0; color: var(--cheese-quiet); }
.ch-text:hover:not(:disabled), .ch-x:hover { background: var(--cheese-hover); }
button:focus-visible { outline: 2px solid var(--cheese-accent); outline-offset: -2px; }
svg { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
.ch-sheet-body { flex: 1; min-height: 0; overflow-y: auto; padding: 16px 20px 20px; overscroll-behavior: contain; }

@media (max-width: 719px) {
  .cheese-sheet { position: fixed; inset: auto 0 0; width: 100%; max-width: none; max-height: calc(100dvh - 24px); margin: 0; border-width: 1px 0 0; border-radius: 16px 16px 0 0; box-shadow: 0 -8px 32px rgb(0 0 0 / .2); transition: height .25s ease-out, transform .25s ease-out; }
  .cheese-sheet.is-dragging { transition: none; }
  /* The header is dragged, not scrolled or selected. */
  header { touch-action: none; user-select: none; -webkit-user-select: none; }
  .ch-grip { box-sizing: border-box; display: grid; place-items: center; width: 100%; height: 20px; padding: 0; border-radius: 16px 16px 0 0; }
  .ch-grip i { width: 36px; height: 5px; border-radius: 3px; background: var(--cheese-rule); }
  .ch-sheet-head { padding-left: 16px; min-height: 44px; }
  .is-form { padding-left: 8px; }
  .ch-sheet-body { padding: 16px 16px calc(20px + env(safe-area-inset-bottom, 0px)); }
  .at-peek { height: calc(148px + env(safe-area-inset-bottom, 0px)); }
  .at-half { height: 50dvh; }
  .at-full { height: calc(100dvh - 24px); }
  .at-peek .ch-sheet-body { overflow: hidden; }
  .is-modal[open] { animation: ch-sheet-up .25s ease-out; }
}
@keyframes ch-sheet-up { from { transform: translateY(100%); } }
@media (prefers-reduced-motion: reduce) { .cheese-sheet { transition: none; animation: none !important; } }
</style>
