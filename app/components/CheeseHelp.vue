<script setup lang="ts">
// The top bar's help menu, beside the person: the "?" that opens About
// Powered by Cheese (a page of its own on the home site) and the shared
// Terms, Privacy, Content policy and Contact pages. G (2026-12-06): the
// policies don't belong in the account menu, which is only about the person.
// An app adds its own help (a tour, a guide) in the default slot, above them.
import { ABOUT_PATH, LEGAL_LINKS } from '../utils/family'

const { cheese } = useAppConfig()
</script>

<template>
  <CheesePopover class="cheese-help-menu" align="end" label="About and help" :width="260">
    <template #trigger>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M9.6 9.4a2.5 2.5 0 0 1 4.8 1c0 1.7-2.4 2.1-2.4 3.6" /><circle class="ch-dot" cx="12" cy="17" r=".6" /></svg>
    </template>
    <div v-if="$slots.default" class="ch-group"><slot /></div>
    <div class="ch-group">
      <a class="ch-row" :href="`${cheese.home}${ABOUT_PATH}`">About Powered by Cheese</a>
    </div>
    <nav class="ch-group" aria-label="Powered by Cheese policies">
      <a v-for="l in LEGAL_LINKS" :key="l.path" class="ch-row" :href="`${cheese.home}${l.path}`">{{ l.long }}</a>
    </nav>
  </CheesePopover>
</template>

<style scoped>
svg { fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; }
.ch-dot { fill: currentColor; }
.ch-group { display: flex; flex-direction: column; gap: 2px; margin-top: 4px; padding-top: 4px; border-top: 1px solid var(--cheese-rule); }
.ch-group:first-child { margin-top: 0; padding-top: 0; border-top: 0; }
.ch-row, .ch-group :slotted(a), .ch-group :slotted(button) {
  box-sizing: border-box; display: flex; align-items: center; gap: 8px; width: 100%; min-height: 40px; margin: 0; padding: 0 8px;
  font: inherit; color: var(--cheese-ink); background: none; border: 0; border-radius: 8px; text-align: left; text-decoration: none; cursor: pointer;
}
.ch-row:hover, .ch-group :slotted(a:hover), .ch-group :slotted(button:hover) { background: var(--cheese-hover); }
a:focus-visible, .ch-group :slotted(:focus-visible) { outline: 2px solid var(--cheese-gold); outline-offset: 2px; }
@media (pointer: coarse) { .ch-row, .ch-group :slotted(a), .ch-group :slotted(button) { min-height: 44px; } }
</style>
