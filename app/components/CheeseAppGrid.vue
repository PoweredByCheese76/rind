<script setup lang="ts">
// The left edge of the top bar: one mark, the app's own badge (the family
// wedge on the home site, which has no app), with a chevron. It opens where
// you can go: Home (poweredbycheese.com) always first, then the apps this
// person can open (CheeseAppTiles). Nothing else: help is in the account menu
// on the right, and the policies are on the Help page (G, 2026-12-10).
const { cheese } = useAppConfig()
const dark = useCheeseDark()
// As in CheeseTopBar: both accents go to CSS, so the badge is right before any script.
const accents = { '--cheese-accent-light': cheese.accent.light, '--cheese-accent-dark': cheese.accent.dark }
const HOUSE = ['M4 11 12 4l8 7', 'M6 9.5V20h12V9.5', 'M10 20v-5h4v5']
</script>

<template>
  <CheesePopover class="cheese-app-grid" label="Powered by Cheese: home and apps" :width="320">
    <template #trigger="{ open }">
      <span class="ch-mark" :class="{ 'cheese-auto': cheese.scheme === 'both', 'cheese-dark': dark, 'is-open': open }" :style="accents">
        <CheeseBadge v-if="cheese.app" :motif="cheese.motif" color="var(--cheese-accent)" :size="28" aria-hidden="true" />
        <CheeseMark v-else :size="24" />
        <svg class="ch-chevron" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="m3 4.5 3 3 3-3" /></svg>
      </span>
    </template>
    <template #default="{ dark: panelDark }">
      <a class="ch-home" :href="cheese.home">
        <svg class="ch-ico" viewBox="0 0 24 24" aria-hidden="true"><path v-for="d in HOUSE" :key="d" :d="d" /></svg>
        <span>Home</span><small>poweredbycheese.com</small>
      </a>
      <CheeseAppTiles :dark="panelDark" />
    </template>
  </CheesePopover>
</template>

<style scoped>
.ch-mark { display: flex; align-items: center; gap: 2px; padding: 0 4px; }
.ch-chevron { fill: none; stroke: var(--cheese-quiet); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; transition: transform .15s; }
.is-open .ch-chevron { transform: rotate(180deg); }
@media (prefers-reduced-motion: reduce) { .ch-chevron { transition: none; } }
.ch-home { box-sizing: border-box; display: flex; align-items: center; gap: 10px; min-height: 40px; margin-bottom: 6px; padding: 0 8px; border-bottom: 1px solid var(--cheese-rule); border-radius: 8px 8px 0 0; color: var(--cheese-ink); text-decoration: none; }
.ch-home:hover { background: var(--cheese-hover); }
.ch-home small { margin-left: auto; color: var(--cheese-quiet); font-size: 12px; white-space: nowrap; }
.ch-ico { flex: none; width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; color: var(--cheese-quiet); }
a:focus-visible { outline: 2px solid var(--cheese-gold); outline-offset: 2px; }
@media (pointer: coarse) { .ch-home { min-height: 44px; } }
</style>
