<script setup lang="ts">
// The list of apps in the family, opened from the bar.
const props = defineProps<{ dark: boolean }>()
const { cheese } = useAppConfig()
const apps = useCheeseApps()
const open = ref(false)
const root = ref<HTMLElement>()

function onDocument(e: Event) {
  if (open.value && root.value && !root.value.contains(e.target as Node)) open.value = false
}
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') open.value = false
}
onMounted(() => {
  document.addEventListener('click', onDocument)
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', onDocument)
  document.removeEventListener('keydown', onKey)
})
</script>

<template>
  <div ref="root" class="cheese-switcher">
    <button type="button" :aria-expanded="open" aria-controls="cheese-apps" @click="open = !open">
      All apps
    </button>
    <ul v-show="open" id="cheese-apps">
      <li v-for="a in apps" :key="a.app">
        <a :href="a.url" :aria-current="a.app === cheese.app ? 'page' : undefined">
          <CheeseBadge :motif="a.motif" :color="props.dark ? a.accent.dark : a.accent.light" :size="20" />
          <span>{{ a.name }}</span>
          <small v-if="a.status && a.status !== 'live'">{{ a.status }}</small>
        </a>
      </li>
      <li class="home"><a :href="cheese.home">poweredbycheese.com</a></li>
    </ul>
  </div>
</template>

<style scoped>
/* Its own stacking layer, so the open list sits above everything else in the bar. */
.cheese-switcher { position: relative; z-index: 10; }
button { font: inherit; color: var(--cheese-ink); background: none; border: 1px solid var(--cheese-rule); border-radius: 8px; padding: 4px 10px; cursor: pointer; }
button::after { content: " ▾"; }
ul { position: absolute; right: 0; top: calc(100% + 6px); z-index: 1000; width: 250px; margin: 0; padding: 6px; list-style: none; background: var(--cheese-paper); border: 1px solid var(--cheese-rule); border-radius: 12px; box-shadow: 0 10px 30px rgb(0 0 0 / .18); }
li a { display: grid; grid-template-columns: 20px 1fr auto; align-items: center; gap: 10px; padding: 7px 8px; border-radius: 8px; color: var(--cheese-ink); text-decoration: none; }
li a:hover, li a[aria-current] { background: var(--cheese-hover); }
small { color: var(--cheese-quiet); font-size: 10.5px; text-transform: uppercase; letter-spacing: .06em; }
.home { border-top: 1px solid var(--cheese-rule); margin-top: 4px; padding-top: 4px; }
.home a { display: block; color: var(--cheese-gold); }
button:focus-visible, a:focus-visible { outline: 2px solid var(--cheese-gold); outline-offset: 2px; }
/* Apple's HIG: 44x44pt touch targets. */
@media (pointer: coarse) {
  button, li a, .home a { box-sizing: border-box; min-height: 44px; }
  .home a { display: flex; align-items: center; }
}
</style>
