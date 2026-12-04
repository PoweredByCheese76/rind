<script setup lang="ts">
// The family bar, above an app's own header: home to poweredbycheese.com,
// this app's cheese and name, the app switcher, and the account slot
// (CheeseSignIn by default; an app may put its own account menu there).
// The home site itself (no `app` in its config) shows the home link alone.
const { cheese } = useAppConfig()
const dark = useCheeseDark()
const color = computed(() => dark.value ? cheese.accent.dark : cheese.accent.light)
</script>

<template>
  <div class="cheese-bar" :class="{ 'cheese-dark': dark, 'cheese-home': !cheese.app }">
    <a class="home" :href="cheese.home">
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M1.5 12.5 8 3.5l6.5 9z" /><circle cx="7" cy="10" r="1.2" class="hole" /><circle cx="10" cy="10.8" r=".9" class="hole" /></svg>
      <span>Powered by Cheese</span>
    </a>
    <template v-if="cheese.app">
      <span class="sep" aria-hidden="true" />
      <span class="app">
        <CheeseBadge :motif="cheese.motif" :color="color" :size="22" />
        <span class="name">{{ cheese.name }}</span>
      </span>
    </template>
    <span class="grow" />
    <CheeseSwitcher :dark="dark" />
    <slot name="account" />
  </div>
</template>

<style scoped>
.cheese-bar {
  display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
  padding: 6px max(14px, env(safe-area-inset-right, 0px)) 6px max(14px, env(safe-area-inset-left, 0px));
  background: var(--cheese-paper); color: var(--cheese-ink); border-bottom: 1px solid var(--cheese-rule);
  font: 500 13px/1.4 var(--cheese-font-body);
}
.home { display: flex; align-items: center; gap: 6px; color: var(--cheese-gold); text-decoration: none; font-size: 11.5px; font-weight: 600; letter-spacing: .05em; text-transform: uppercase; }
.home path { fill: currentColor; }
.home .hole { fill: var(--cheese-paper); }
.home:hover span { text-decoration: underline; }
.sep { width: 1px; height: 18px; background: var(--cheese-rule); }
.app { display: flex; align-items: center; gap: 8px; }
.name { font: 600 16px/1 var(--cheese-font-display); }
.grow { flex: 1; }
a:focus-visible { outline: 2px solid var(--cheese-gold); outline-offset: 2px; border-radius: 4px; }
@media (max-width: 480px) { .cheese-bar:not(.cheese-home) .home span, .sep { display: none; } }
/* Apple's HIG: 44x44pt touch targets. The controls grow, so the bar drops its own padding. */
@media (pointer: coarse) {
  .cheese-bar { padding-top: 0; padding-bottom: 0; }
  .home { min-width: 44px; min-height: 44px; justify-content: center; }
}
</style>
