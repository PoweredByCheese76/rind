<script setup lang="ts">
// Every app in the family as tiles, this one marked: the top of the Powered by
// Cheese panel. Its own component so apps.json is read only once the panel
// opens: read on every page, it raced the page's own reads of it.
const props = defineProps<{ dark: boolean }>()
const { cheese } = useAppConfig()
const apps = useCheeseApps()
</script>

<template>
  <ul class="ch-tiles">
    <li v-for="a in apps" :key="a.app">
      <a :href="a.url" :aria-current="a.app === cheese.app ? 'page' : undefined">
        <CheeseBadge :motif="a.motif" :color="props.dark ? a.accent.dark : a.accent.light" :size="28" />
        <span>{{ a.name }}</span>
        <small v-if="a.status && a.status !== 'live'">{{ a.status }}</small>
      </a>
    </li>
  </ul>
</template>

<style scoped>
.ch-tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 2px; margin: 0; padding: 0; list-style: none; }
.ch-tiles a { box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 4px; min-height: 72px; padding: 8px 2px; border-radius: 10px; color: var(--cheese-ink); font-size: 12px; text-align: center; text-decoration: none; overflow-wrap: anywhere; }
.ch-tiles a:hover { background: var(--cheese-hover); }
.ch-tiles a[aria-current] { background: var(--cheese-hover); font-weight: 600; }
.ch-tiles small { color: var(--cheese-quiet); font-size: 10.5px; }
a:focus-visible { outline: 2px solid var(--cheese-gold); outline-offset: 2px; }
</style>
