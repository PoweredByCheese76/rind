<script setup lang="ts">
// The right edge of the top bar: the person. Signed in, their initial opens
// one menu that is the same in every app: who they are, the shared account
// page, this app's own settings, the light/dark choice that follows them
// across the family, the shared policies and Sign out. Signed out, the same
// menu offers "Continue with Cheese ID" instead.
//
// The app supplies what only it knows: `user`, where its sign-in and settings
// live (a route, or leave it out and listen for `sign-in` / `settings`), and
// what signing out does (`sign-out`). `theme` is emitted when the person
// picks one, and once on load when a choice was saved in another app.
import { LEGAL_LINKS } from '../utils/family'
import { THEMES, type CheeseTheme } from '../utils/theme'

const props = defineProps<{
  user?: { name: string, email?: string } | null
  signInTo?: string
  settingsTo?: string
  /** True when the app opens its settings itself, on `settings`, instead of at a route. */
  settings?: boolean
  /** For an app with no sign-in at all: the menu keeps appearance and policies. */
  noSignIn?: boolean
}>()
const emit = defineEmits<{ 'sign-in': [], 'settings': [], 'sign-out': [], 'theme': [theme: CheeseTheme] }>()
const { cheese } = useAppConfig()
const { theme, set } = useCheeseTheme(t => emit('theme', t))
const initial = computed(() => props.user?.name.trim().charAt(0).toUpperCase() || '?')
const NuxtLink = resolveComponent('NuxtLink')
</script>

<template>
  <CheesePopover class="cheese-account-menu" align="end" :label="user ? `${user.name}: profile and settings` : 'Profile and settings'">
    <template #trigger>
      <span v-if="user" class="avatar">{{ initial }}</span>
      <svg v-else class="nobody" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="9" r="3.6" /><path d="M5 19.5c1.2-3.4 4-5 7-5s5.8 1.6 7 5" /></svg>
    </template>
    <div v-if="user" class="who">
      <span class="avatar big" aria-hidden="true">{{ initial }}</span>
      <span class="names"><strong>{{ user.name }}</strong><small>{{ user.email ? `Cheese ID · ${user.email}` : 'Cheese ID' }}</small></span>
    </div>
    <component
      :is="signInTo ? NuxtLink : 'button'" v-else-if="!noSignIn" class="signin"
      :to="signInTo" :type="signInTo ? undefined : 'button'" @click="emit('sign-in')"
    >
      Continue with Cheese ID
    </component>
    <div class="group">
      <a v-if="user" class="row" :href="`${cheese.home}/account`">Profile and account</a>
      <component
        :is="settingsTo ? NuxtLink : 'button'" v-if="user && (settingsTo || settings)" class="row"
        :to="settingsTo" :type="settingsTo ? undefined : 'button'" @click="emit('settings')"
      >
        <span>{{ cheese.name }} settings</span><small>this app</small>
      </component>
      <slot />
      <div v-if="cheese.scheme === 'both'" class="row theme" role="group" aria-label="Appearance">
        <span>Appearance</span>
        <span class="seg">
          <button
            v-for="t in THEMES" :key="t.id" type="button" data-keep-open
            :aria-pressed="theme === t.id" @click="set(t.id)"
          >{{ t.label }}</button>
        </span>
      </div>
    </div>
    <nav class="legal" aria-label="Powered by Cheese policies">
      <a v-for="l in LEGAL_LINKS" :key="l.path" :href="`${cheese.home}${l.path}`">{{ l.label }}</a>
    </nav>
    <div v-if="user" class="group">
      <button type="button" class="row" @click="emit('sign-out')">Sign out</button>
    </div>
  </CheesePopover>
</template>

<style scoped>
.avatar { width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; background: var(--cheese-gold); color: var(--cheese-paper); font: 700 14px/1 var(--cheese-font-body); }
.avatar.big { width: 40px; height: 40px; font-size: 16px; flex: none; }
.nobody { fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; }
.who { display: flex; align-items: center; gap: 12px; padding: 8px; }
.names { display: flex; flex-direction: column; min-width: 0; }
.names strong { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
small { color: var(--cheese-quiet); font-size: 12px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.signin { box-sizing: border-box; display: flex; align-items: center; justify-content: center; width: 100%; min-height: 40px; margin: 0; padding: 0 12px; font: inherit; font-weight: 600; color: var(--cheese-gold); background: none; border: 1px solid var(--cheese-gold); border-radius: 8px; text-decoration: none; cursor: pointer; }
.group { display: flex; flex-direction: column; gap: 2px; margin-top: 4px; padding-top: 4px; border-top: 1px solid var(--cheese-rule); }
.group:first-child { margin-top: 0; padding-top: 0; border-top: 0; }
.row, .group :slotted(a), .group :slotted(button) {
  box-sizing: border-box; display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; min-height: 40px; margin: 0; padding: 0 8px;
  font: inherit; color: var(--cheese-ink); background: none; border: 0; border-radius: 8px; text-align: left; text-decoration: none; cursor: pointer;
}
a.row:hover, button.row:hover, .group :slotted(a:hover), .group :slotted(button:hover) { background: var(--cheese-hover); }
.theme { cursor: default; }
.seg { display: flex; gap: 2px; padding: 3px; border-radius: 10px; background: var(--cheese-hover); }
.seg button { min-height: 28px; margin: 0; padding: 0 10px; font: inherit; font-size: 13px; font-weight: 600; color: var(--cheese-quiet); background: none; border: 0; border-radius: 7px; cursor: pointer; }
.seg button[aria-pressed="true"] { background: var(--cheese-paper); color: var(--cheese-ink); box-shadow: 0 0 0 1px var(--cheese-rule); }
.legal { display: flex; flex-wrap: wrap; gap: 2px 12px; margin-top: 4px; padding: 8px 8px 4px; border-top: 1px solid var(--cheese-rule); font-size: 12px; }
.legal a { color: var(--cheese-quiet); text-decoration: none; }
.legal a:hover { color: var(--cheese-ink); text-decoration: underline; }
a:focus-visible, button:focus-visible { outline: 2px solid var(--cheese-gold); outline-offset: 2px; }
@media (pointer: coarse) {
  .row, .signin, .group :slotted(a), .group :slotted(button) { min-height: 44px; }
  .seg button { min-height: 38px; min-width: 44px; }
  .legal { row-gap: 0; padding-top: 0; padding-bottom: 0; }
  .legal a { display: inline-flex; align-items: center; box-sizing: border-box; min-width: 44px; min-height: 44px; }
}
</style>
