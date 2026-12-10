<script setup lang="ts">
// The one bar every app in the family shares, so moving between apps feels
// like moving between rooms of one house.
// Left edge: the Powered by Cheese mark (CheeseAppGrid: every app, then
// home, About, Help and legal and the policies), then this app's cheese and
// name. Middle: the app's own sections (default slot). (An app whose middle
// is not a list of sections, such as a chart's symbol and price, fills
// #center instead, unstyled.) Right edge: the app's own tools (#tools: search,
// a bell) and the person (CheeseAccount: App Settings, Cheese Settings,
// Profile, Help and Sign out, nothing else; G, 2026-12-09). The bar looks
// and measures the same everywhere; an app shows through in its accent line,
// its name and what it puts in the slots.
//   <CheeseTopBar :user="me" sign-in-to="/login" settings-to="/settings" help-to="/help" @sign-out="signOut" @theme="apply">
//     <NuxtLink to="/">Overview</NuxtLink> ...
//     <template #tools><AppBell /></template>
//   </CheeseTopBar>
// Links in the default slot are styled as sections; aria-current="page" (or
// NuxtLink's active class) marks the one the person is in. Below 720px the
// sections are hidden (apps keep their own phone tab bar) unless `phone-nav`,
// which gives them a second row under the bar.
import type { CheeseTheme } from '../utils/theme'
import type { CheeseSignOut } from '../../shared/utils/sso'

defineProps<{
  user?: { name: string, email?: string } | null
  signInTo?: string
  settingsTo?: string
  settings?: boolean
  /** This app's own help page (CheeseAccount's Help row). */
  helpTo?: string
  /** The app opens its help itself, on `help`. */
  help?: boolean
  /** The app's settings work signed out too. */
  guestSettings?: boolean
  noSignIn?: boolean
  localAccount?: boolean
  /** Where the name leads; '/' by default. */
  to?: string
  /** Keep the sections on a phone, in a row of their own under the bar. */
  phoneNav?: boolean
  /** True when the app already knows this person is a Powered by Cheese admin (CheeseAccount). */
  admin?: boolean
}>()
defineEmits<{ 'sign-in': [], 'settings': [], 'help': [], 'sign-out': [how: CheeseSignOut], 'theme': [theme: CheeseTheme] }>()
defineSlots<{ default?: () => unknown, center?: () => unknown, tools?: () => unknown, brand?: () => unknown }>()
const { cheese } = useAppConfig()
const dark = useCheeseDark()
// Both accents go to CSS, which picks one (cheese.css): right in the server's render, before any script.
const accents = { '--cheese-accent-light': cheese.accent.light, '--cheese-accent-dark': cheese.accent.dark }
</script>

<template>
  <header class="cheese-topbar" :class="{ 'cheese-auto': cheese.scheme === 'both', 'cheese-dark': dark, 'phone-nav': phoneNav }" :style="accents">
    <CheeseAppGrid />
    <slot name="brand">
      <NuxtLink class="ch-brand" :to="to ?? '/'">
        <CheeseBadge :motif="cheese.motif" color="var(--cheese-accent)" :size="26" />
        <span>{{ cheese.name }}</span>
      </NuxtLink>
    </slot>
    <nav v-if="$slots.default" class="ch-sections" :aria-label="`${cheese.name} sections`"><slot /></nav>
    <div v-else-if="$slots.center" class="ch-center"><slot name="center" /></div>
    <span v-else class="ch-sections" />
    <div v-if="$slots.tools" class="ch-tools"><slot name="tools" /></div>
    <CheeseAccount
      :user="user" :sign-in-to="signInTo" :settings-to="settingsTo" :settings="settings" :help-to="helpTo" :help="help" :guest-settings="guestSettings" :no-sign-in="noSignIn" :local-account="localAccount" :admin="admin"
      @settings="$emit('settings')" @help="$emit('help')" @sign-in="$emit('sign-in')" @sign-out="$emit('sign-out', $event)" @theme="$emit('theme', $event)"
    />
    <CheeseKeys v-if="cheese.system" />
  </header>
</template>

<style scoped>
.cheese-topbar {
  box-sizing: border-box; display: flex; align-items: center; gap: 8px; min-height: 56px; padding: 0 12px;
  font: 500 14px/1.4 var(--cheese-font-body); color: var(--cheese-ink); background: var(--cheese-paper);
  border-bottom: 2px solid var(--cheese-accent);
}
.ch-brand { display: flex; align-items: center; gap: 8px; margin-right: 12px; color: var(--cheese-ink); text-decoration: none; font: 600 18px/1 var(--cheese-font-display); white-space: nowrap; }
.ch-sections { display: flex; align-items: center; gap: 2px; flex: 1; min-width: 0; overflow-x: auto; scrollbar-width: none; }
.ch-sections :slotted(a), .ch-sections :slotted(button) {
  box-sizing: border-box; display: flex; align-items: center; flex: none; min-height: 36px; margin: 0; padding: 0 12px;
  font: inherit; color: var(--cheese-quiet); background: none; border: 0; border-radius: 8px; text-decoration: none; white-space: nowrap; cursor: pointer;
}
.ch-sections :slotted(a:hover), .ch-sections :slotted(button:hover) { color: var(--cheese-ink); background: var(--cheese-hover); }
.ch-sections :slotted([aria-current="page"]), .ch-sections :slotted(.on), .ch-sections :slotted(.router-link-exact-active) { color: var(--cheese-ink); font-weight: 600; background: var(--cheese-hover); box-shadow: inset 0 -2px 0 var(--cheese-accent); }
.ch-center { display: flex; align-items: center; gap: 8px; flex: 1; min-width: 0; }
.ch-tools { display: flex; align-items: center; gap: 4px; flex: none; color: var(--cheese-ink); }
.ch-brand:focus-visible, .ch-sections :slotted(:focus-visible) { outline: 2px solid var(--cheese-gold); outline-offset: 2px; }
@media (max-width: 719px) {
  .cheese-topbar { gap: 4px; padding: 0 6px; }
  .cheese-topbar:not(.phone-nav) .ch-sections :slotted(*) { display: none; }
  /* With phone-nav the sections get a row of their own under the bar, scrolling sideways if they must. */
  .cheese-topbar.phone-nav { flex-wrap: wrap; }
  .cheese-topbar.phone-nav .ch-brand { flex: 1; min-width: 0; }
  .cheese-topbar.phone-nav .ch-sections { order: 9; flex: none; width: 100%; border-top: 1px solid var(--cheese-rule); }
  .ch-brand { margin-right: 4px; font-size: 17px; overflow: hidden; }
  /* Room for a g or y: overflow would cut it off. */
  .ch-brand span { overflow: hidden; line-height: 1.4; text-overflow: ellipsis; }
}
@media (pointer: coarse) { .ch-brand, .ch-sections :slotted(a), .ch-sections :slotted(button) { box-sizing: border-box; min-height: 44px; } }
</style>
