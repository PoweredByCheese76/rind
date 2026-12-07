<script setup lang="ts">
// One button. `primary` is the page's one main action; everything else is
// `secondary`, `quiet` (no border) or `danger`. `to` makes it an app link,
// `href` a plain one (another site, or a server route a client-side link
// would miss). `loading` keeps its width, says it is busy and stops clicks.
const props = withDefaults(defineProps<{
  kind?: 'primary' | 'secondary' | 'quiet' | 'danger'
  type?: 'button' | 'submit'
  to?: string
  href?: string
  loading?: boolean
  disabled?: boolean
  /** As wide as what it is in. */
  block?: boolean
}>(), { kind: 'secondary', type: 'button', to: undefined, href: undefined })
const NuxtLink = resolveComponent('NuxtLink')
const is = computed(() => props.to ? NuxtLink : props.href ? 'a' : 'button')
const off = computed(() => props.disabled || props.loading)
const attrs = computed(() => ({
  'aria-busy': props.loading || undefined,
  ...(props.to || props.href
    ? { ...(props.to ? { to: props.to } : { href: props.href }), 'aria-disabled': off.value || undefined, 'onClickCapture': stopWhenOff }
    : { type: props.type, disabled: off.value }),
}))
// A link has no `disabled`. The click that starts the loading still goes through: this is only read by the next one.
function stopWhenOff(e: Event) {
  if (!off.value) return
  e.preventDefault()
  e.stopImmediatePropagation()
}
</script>

<template>
  <component :is="is" class="cheese-button" :class="[`is-${kind}`, { 'is-block': block, 'is-loading': loading }]" v-bind="attrs">
    <span v-if="loading" class="ch-spin" aria-hidden="true" />
    <slot />
  </component>
</template>

<style scoped>
.cheese-button {
  box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: var(--cheese-control); margin: 0; padding: 0 16px;
  font: 600 var(--cheese-text-small)/1.2 var(--cheese-font-body); color: var(--cheese-ink); background: var(--cheese-paper);
  border: 1px solid var(--cheese-rule); border-radius: var(--cheese-radius); text-decoration: none; white-space: nowrap; cursor: pointer;
}
.cheese-button:hover { background: var(--cheese-hover); }
.is-primary { color: var(--cheese-on-accent); background: var(--cheese-accent); border-color: var(--cheese-accent); }
.is-primary:hover { background: color-mix(in srgb, var(--cheese-accent) 88%, var(--cheese-ink)); }
.is-quiet { background: none; border-color: transparent; }
.is-danger { color: var(--cheese-bad); border-color: var(--cheese-bad); }
.is-block { display: flex; width: 100%; }
.cheese-button:disabled, .cheese-button[aria-disabled] { opacity: .55; cursor: default; }
.cheese-button.is-loading { opacity: .8; cursor: progress; }
.cheese-button:focus-visible { outline: 2px solid var(--cheese-accent); outline-offset: 2px; }
.ch-spin { width: 14px; height: 14px; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: cheese-spin .8s linear infinite; }
@keyframes cheese-spin { to { transform: rotate(1turn); } }
@media (prefers-reduced-motion: reduce) { .ch-spin { animation-duration: 3s; } }
</style>
