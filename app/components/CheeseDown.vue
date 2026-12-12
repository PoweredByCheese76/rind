<script setup lang="ts">
// The app's own server can't be reached, said plainly: what is down, that
// nothing is lost, and Try again. Never a sign-in form or an empty list in its
// place. Without `banner` it stands in for the page; `banner` is a strip over
// a page that still has something to show. `retry` asks again (return its
// promise): the button calls it, and so does the component every half minute
// while the page is in view and as soon as the browser is back online. The app
// takes this away once it answers.
//   <CheeseDown v-if="down" :retry="load" safe="Your list is safe." />
const props = withDefaults(defineProps<{
  retry: () => unknown
  /** What is kept, in the app's words. */
  safe?: string
  banner?: boolean
}>(), { safe: 'Everything you saved is safe.' })
const { cheese } = useAppConfig()
const busy = ref(false)
const offline = ref(false)
async function again() {
  if (busy.value) return
  busy.value = true
  try { await props.retry() }
  catch { /* Still down, which is what this already says. */ }
  finally { busy.value = false }
}
let timer: ReturnType<typeof setInterval> | undefined
function onLine() {
  offline.value = !navigator.onLine
  if (navigator.onLine) again()
}
function onOffLine() { offline.value = true }
onMounted(() => {
  offline.value = !navigator.onLine
  timer = setInterval(() => { if (!document.hidden && navigator.onLine) again() }, 30_000)
  addEventListener('online', onLine)
  addEventListener('offline', onOffLine)
})
onBeforeUnmount(() => {
  clearInterval(timer)
  removeEventListener('online', onLine)
  removeEventListener('offline', onOffLine)
})
const title = computed(() => offline.value ? 'You\'re offline' : `${cheese.name} is offline right now`)
const text = computed(() => offline.value ? `${cheese.name} carries on when your connection is back. ${props.safe}` : `${props.safe} It usually comes back on its own, and this page keeps checking.`)
</script>

<template>
  <div v-if="banner" class="cheese-down-banner" role="status">
    <p><strong>{{ title }}.</strong> {{ safe }}</p>
    <CheeseButton :loading="busy" @click="again">Try again</CheeseButton>
  </div>
  <div v-else class="cheese-down" role="status">
    <section>
      <CheeseBadge :motif="cheese.motif" color="var(--cheese-accent)" :size="40" aria-hidden="true" />
      <h1>{{ title }}</h1>
      <p>{{ text }}</p>
      <CheeseButton kind="primary" block :loading="busy" @click="again">Try again</CheeseButton>
      <CheeseButton kind="quiet" block :href="cheese.home">See all apps</CheeseButton>
    </section>
  </div>
</template>

<style scoped>
.cheese-down { box-sizing: border-box; display: grid; place-items: center; min-height: min(640px, calc(100dvh - 58px)); padding: 32px 16px; font: var(--cheese-text)/1.5 var(--cheese-font-body); }
section { box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; width: 100%; max-width: 384px; padding: 24px; color: var(--cheese-ink); background: var(--cheese-paper); border: 1px solid var(--cheese-rule); border-radius: var(--cheese-radius-card); }
h1 { margin: 0; color: var(--cheese-ink); font: 600 26px/1.15 var(--cheese-font-display); letter-spacing: normal; text-wrap: balance; }
p { margin: 0; color: var(--cheese-quiet); font-size: 15px; }
.cheese-down-banner { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; padding: 8px 16px; color: var(--cheese-ink); background: color-mix(in srgb, var(--cheese-warn) 12%, var(--cheese-paper)); border-bottom: 1px solid var(--cheese-rule); font: var(--cheese-text-small)/1.45 var(--cheese-font-body); }
.cheese-down-banner p { flex: 1 1 240px; color: inherit; font-size: inherit; }
</style>
