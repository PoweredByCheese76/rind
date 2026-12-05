<script setup lang="ts">
// The left edge of the top bar: the nine-dot button that opens every app in
// the family, this one marked, with the way home to poweredbycheese.com.
const { cheese } = useAppConfig()
</script>

<template>
  <CheesePopover class="cheese-app-grid" label="All Powered by Cheese apps">
    <template #trigger>
      <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
        <circle v-for="n in 9" :key="n" :cx="4 + ((n - 1) % 3) * 6" :cy="4 + Math.floor((n - 1) / 3) * 6" r="1.7" />
      </svg>
    </template>
    <template #default="{ dark }">
      <a class="ch-home" :href="cheese.home">
        <CheeseMark :size="16" />
        <span>Powered by Cheese</span>
      </a>
      <div class="ch-apps"><CheeseAppList :dark="dark" /></div>
    </template>
  </CheesePopover>
</template>

<style scoped>
svg { fill: currentColor; }
.ch-home { display: flex; align-items: center; gap: 8px; min-height: 40px; padding: 0 8px; border-radius: 8px; color: var(--cheese-gold); text-decoration: none; font-size: 11.5px; font-weight: 600; letter-spacing: .05em; text-transform: uppercase; }
.ch-home:hover { background: var(--cheese-hover); }
.ch-home:focus-visible { outline: 2px solid var(--cheese-gold); outline-offset: 2px; }
.ch-apps { margin-top: 4px; padding-top: 4px; border-top: 1px solid var(--cheese-rule); }
@media (pointer: coarse) { .ch-home { min-height: 44px; } }
</style>
