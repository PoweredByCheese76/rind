<script setup lang="ts">
// The family's apps as tiles, this one marked: the top of the Powered by
// Cheese panel. Every app is there: the person's own first, the last used at
// the top, then the rest (useCheesePanel); one they may be refused is tagged.
// Its own component so apps.json is read only once the panel opens: read on
// every page, it raced the page's own reads of it.
// The browser connects to an app's server early: to the first three when the
// panel opens, and to any other when it is pointed at.
import { restricted } from '../utils/family'

const props = defineProps<{ dark: boolean }>()
const { cheese } = useAppConfig()
const { groups, admin } = useCheesePanel()

const near = ref<string[]>([])
function approach(url: string) {
  const origin = URL.canParse(url) ? new URL(url).origin : ''
  if (origin && origin !== location.origin && !near.value.includes(origin)) near.value = [...near.value, origin]
}
useHead({ link: computed(() => near.value.map(href => ({ rel: 'preconnect' as const, href }))) })
onMounted(() => {
  for (const a of groups.value.flatMap(g => g.apps).filter(a => a.app !== cheese.app).slice(0, 3)) approach(a.url)
})
</script>

<template>
  <div class="ch-panel-apps">
    <section v-for="g in groups" :key="g.id" :aria-label="g.label">
      <p class="ch-head">{{ g.label }}</p>
      <ul class="ch-tiles">
        <li v-for="a in g.apps" :key="a.app">
          <a :href="a.url" :aria-current="a.app === cheese.app ? 'page' : undefined" @pointerenter="approach(a.url)" @focus="approach(a.url)">
            <CheeseBadge :motif="a.motif" :color="props.dark ? a.accent.dark : a.accent.light" :size="28" />
            <span>{{ a.name }}</span>
            <small v-if="a.status && a.status !== 'live'">{{ a.status }}</small>
            <small v-else-if="restricted(a, admin)">{{ restricted(a, admin) }}</small>
          </a>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.ch-head { margin: 4px 8px 6px; color: var(--cheese-quiet); font-size: 12px; font-weight: 600; }
section + section { margin-top: 8px; }
.ch-tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 2px; margin: 0; padding: 0; list-style: none; }
.ch-tiles a { box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 4px; min-height: 72px; padding: 8px 2px; border-radius: 10px; color: var(--cheese-ink); font-size: 12px; text-align: center; text-decoration: none; overflow-wrap: anywhere; }
.ch-tiles a:hover { background: var(--cheese-hover); }
.ch-tiles a[aria-current] { background: var(--cheese-hover); font-weight: 600; }
.ch-tiles small { color: var(--cheese-quiet); font-size: 10.5px; }
a:focus-visible { outline: 2px solid var(--cheese-gold); outline-offset: 2px; }
</style>
