<script setup lang="ts">
// The left edge of the top bar: the Powered by Cheese mark. It opens where
// you can go: every app in the family (this one marked), then the family's
// own pages (home, About, Help and legal, opened at this app's section), and
// the policies as one quiet line at the foot. G (2026-12-06): no separate "?"
// menu; help and legal belong to the Powered by Cheese family.
import { ABOUT_PATH, HELP_PATH, LEGAL_LINKS } from '../utils/family'

const { cheese } = useAppConfig()
const apps = useCheeseApps()
const helpHref = computed(() => `${cheese.home}${HELP_PATH}${cheese.app ? `#${cheese.app}` : ''}`)
</script>

<template>
  <CheesePopover class="cheese-app-grid" label="Powered by Cheese: apps, help and legal" :width="320">
    <template #trigger>
      <span class="ch-mark"><CheeseMark :size="22" /></span>
    </template>
    <template #default="{ dark }">
      <p class="ch-head">Apps</p>
      <ul class="ch-tiles">
        <li v-for="a in apps" :key="a.app">
          <a :href="a.url" :aria-current="a.app === cheese.app ? 'page' : undefined">
            <CheeseBadge :motif="a.motif" :color="dark ? a.accent.dark : a.accent.light" :size="28" />
            <span>{{ a.name }}</span>
            <small v-if="a.status && a.status !== 'live'">{{ a.status }}</small>
          </a>
        </li>
      </ul>
      <nav class="ch-group" aria-label="Powered by Cheese">
        <p class="ch-head">Powered by Cheese</p>
        <a class="ch-row" :href="cheese.home"><span>Home</span><small>poweredbycheese.com</small></a>
        <a class="ch-row" :href="`${cheese.home}${ABOUT_PATH}`">About Powered by Cheese</a>
        <a class="ch-row" :href="helpHref"><span>Help and legal</span><small v-if="cheese.name">{{ cheese.name }} first</small></a>
      </nav>
      <nav class="ch-legal" aria-label="Powered by Cheese policies">
        <a v-for="l in LEGAL_LINKS" :key="l.path" :href="`${cheese.home}${l.path}`">{{ l.label }}</a>
      </nav>
    </template>
  </CheesePopover>
</template>

<style scoped>
.ch-mark { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 8px; background: var(--cheese-hover); }
.ch-head { margin: 4px 8px 6px; color: var(--cheese-quiet); font-size: 12px; font-weight: 600; }
.ch-tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 2px; margin: 0; padding: 0; list-style: none; }
.ch-tiles a { box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 4px; min-height: 72px; padding: 8px 2px; border-radius: 10px; color: var(--cheese-ink); font-size: 12px; text-align: center; text-decoration: none; overflow-wrap: anywhere; }
.ch-tiles a:hover { background: var(--cheese-hover); }
.ch-tiles a[aria-current] { background: var(--cheese-hover); font-weight: 600; }
.ch-tiles small { color: var(--cheese-quiet); font-size: 10.5px; }
.ch-group { display: flex; flex-direction: column; gap: 2px; margin-top: 6px; padding-top: 6px; border-top: 1px solid var(--cheese-rule); }
.ch-row { box-sizing: border-box; display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 40px; padding: 0 8px; border-radius: 8px; color: var(--cheese-ink); text-decoration: none; }
.ch-row:hover { background: var(--cheese-hover); }
.ch-row small { color: var(--cheese-quiet); font-size: 12px; white-space: nowrap; }
.ch-legal { display: flex; flex-wrap: wrap; gap: 0 4px; margin-top: 6px; padding-top: 6px; border-top: 1px solid var(--cheese-rule); }
.ch-legal a { display: flex; align-items: center; min-height: 32px; padding: 0 8px; border-radius: 8px; color: var(--cheese-quiet); font-size: 12px; text-decoration: none; }
.ch-legal a:hover { color: var(--cheese-ink); background: var(--cheese-hover); }
a:focus-visible { outline: 2px solid var(--cheese-gold); outline-offset: 2px; }
@media (pointer: coarse) { .ch-row, .ch-legal a { min-height: 44px; } }
</style>
