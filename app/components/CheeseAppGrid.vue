<script setup lang="ts">
// The left edge of the top bar: the Powered by Cheese mark. It opens where
// you can go: Home (poweredbycheese.com) always first, then the apps this
// person can open (CheeseAppTiles). Nothing else: help is in the account menu
// on the right, and the policies are on the Help page (G, 2026-12-10).
const { cheese } = useAppConfig()
const HOUSE = ['M4 11 12 4l8 7', 'M6 9.5V20h12V9.5', 'M10 20v-5h4v5']
</script>

<template>
  <CheesePopover class="cheese-app-grid" label="Powered by Cheese: home and apps" :width="320">
    <template #trigger>
      <span class="ch-mark"><CheeseMark :size="22" /></span>
    </template>
    <template #default="{ dark }">
      <a class="ch-home" :href="cheese.home">
        <svg class="ch-ico" viewBox="0 0 24 24" aria-hidden="true"><path v-for="d in HOUSE" :key="d" :d="d" /></svg>
        <span>Home</span><small>poweredbycheese.com</small>
      </a>
      <CheeseAppTiles :dark="dark" />
    </template>
  </CheesePopover>
</template>

<style scoped>
.ch-mark { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 8px; background: var(--cheese-hover); }
.ch-home { box-sizing: border-box; display: flex; align-items: center; gap: 10px; min-height: 40px; margin-bottom: 6px; padding: 0 8px; border-bottom: 1px solid var(--cheese-rule); border-radius: 8px 8px 0 0; color: var(--cheese-ink); text-decoration: none; }
.ch-home:hover { background: var(--cheese-hover); }
.ch-home small { margin-left: auto; color: var(--cheese-quiet); font-size: 12px; white-space: nowrap; }
.ch-ico { flex: none; width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; color: var(--cheese-quiet); }
a:focus-visible { outline: 2px solid var(--cheese-gold); outline-offset: 2px; }
@media (pointer: coarse) { .ch-home { min-height: 44px; } }
</style>
