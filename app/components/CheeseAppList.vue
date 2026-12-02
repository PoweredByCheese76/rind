<script setup lang="ts">
// Every app in the family, this one marked: the list in CheeseMenu's pull-down.
const props = defineProps<{ dark: boolean }>()
const { cheese } = useAppConfig()
const apps = useCheeseApps()
</script>

<template>
  <ul class="cheese-app-list">
    <li v-for="a in apps" :key="a.app">
      <a :href="a.url" :aria-current="a.app === cheese.app ? 'page' : undefined">
        <CheeseBadge :motif="a.motif" :color="props.dark ? a.accent.dark : a.accent.light" :size="20" />
        <span>{{ a.name }}</span>
        <small v-if="a.status && a.status !== 'live'">{{ a.status }}</small>
      </a>
    </li>
  </ul>
</template>

<style scoped>
ul { margin: 0; padding: 0; list-style: none; }
li a { display: grid; grid-template-columns: 20px 1fr auto; align-items: center; gap: 10px; padding: 7px 8px; border-radius: 8px; color: var(--cheese-ink); text-decoration: none; }
li a:hover, li a[aria-current] { background: var(--cheese-hover); }
small { color: var(--cheese-quiet); font-size: 10.5px; text-transform: uppercase; letter-spacing: .06em; }
a:focus-visible { outline: 2px solid var(--cheese-gold); outline-offset: 2px; }
@media (pointer: coarse) { li a { box-sizing: border-box; min-height: 44px; } }
</style>
