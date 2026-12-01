<script setup lang="ts">
// The family footer: home and the shared pages on poweredbycheese.com.
// The default slot adds the app's own links (Help, Pricing, ...) before them.
const { cheese } = useAppConfig()
const dark = useCheeseDark()
const links = [
  ['Terms', '/legal/terms'],
  ['Privacy', '/legal/privacy'],
  ['Content policy', '/legal/content'],
  ['Contact', '/contact'],
] as const
</script>

<template>
  <footer class="cheese-footer" :class="{ 'cheese-dark': dark }">
    <nav aria-label="Powered by Cheese">
      <slot />
      <a v-for="[label, path] in links" :key="path" :href="`${cheese.home}${path}`">{{ label }}</a>
    </nav>
    <a class="family" :href="cheese.home">Powered by Cheese</a>
  </footer>
</template>

<style scoped>
.cheese-footer {
  display: flex; flex-wrap: wrap; align-items: center; gap: 8px 20px;
  padding: 14px max(16px, env(safe-area-inset-right, 0px)) calc(14px + env(safe-area-inset-bottom, 0px)) max(16px, env(safe-area-inset-left, 0px));
  background: var(--cheese-paper); color: var(--cheese-quiet); border-top: 1px solid var(--cheese-rule);
  font: 13px/1.4 var(--cheese-font-body);
}
nav { display: flex; flex-wrap: wrap; gap: 6px 18px; }
nav :deep(a), nav a { color: var(--cheese-ink); text-decoration: none; }
nav :deep(a:hover), nav a:hover { text-decoration: underline; }
.family { margin-left: auto; color: var(--cheese-gold); font-weight: 600; text-decoration: none; }
a:focus-visible { outline: 2px solid var(--cheese-gold); outline-offset: 2px; }
/* Apple's HIG: 44x44pt touch targets. The links grow, so the rows and the footer lose their spacing. */
@media (pointer: coarse) {
  .cheese-footer { row-gap: 0; padding-top: 0; padding-bottom: env(safe-area-inset-bottom, 0px); }
  nav { row-gap: 0; }
  nav :deep(a), nav a, .family { display: inline-flex; align-items: center; justify-content: center; min-width: 44px; min-height: 44px; }
}
</style>
