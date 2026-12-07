<script setup lang="ts">
// The right edge of the top bar: the person. Signed in, their initial opens
// one menu that is the same in every app: who they are; this app's own
// settings and help (the `help` slot); then what applies everywhere: their
// Cheese ID on the Cheese Center's account page, the light/dark choice that
// follows them across the family; and "Sign out of all apps". The family's
// pages and policies are on the left, in the Powered by Cheese panel
// (CheeseAppGrid). Signed out, the same menu offers "Continue with Cheese ID".
//
// The app supplies what only it knows: `user`, where its sign-in and settings
// live (a route, or leave it out and listen for `sign-in` / `settings`), and
// what signing out does (`sign-out`). `theme` is emitted when the person
// picks one, and once on load when a choice was saved in another app.
// Sign out signs the person out of every app and of Cheese ID
// (useCheeseSignOut), then emits `sign-out` with `{ everywhere: true }` for
// the app's own, whose server then records the sign-out for every device
// (README, "Signing out everywhere"); when they signed out in another app,
// this one emits `sign-out` with `{ everywhere: false }` on its own.
// Admins also get "Powered by Cheese admin": shown when the app says so
// (`admin`, from its Cheese ID groups claim) or the admin app does
// (useCheeseAdmin), in every app, signed in here or not.
import { THEMES, type CheeseTheme } from '../utils/theme'
import { ACCOUNT_PATH, feedbackPath } from '../utils/family'
import { recentCookie } from '../utils/recent'
import type { CheeseSignOut } from '../../shared/utils/sso'

const props = defineProps<{
  user?: { name: string, email?: string } | null
  signInTo?: string
  settingsTo?: string
  /** True when the app opens its settings itself, on `settings`, instead of at a route. */
  settings?: boolean
  /** For an app with no sign-in at all: the menu keeps appearance. */
  noSignIn?: boolean
  /** For an app whose accounts are its own, not Cheese ID: plain "Sign in", and no link to the shared account page. */
  localAccount?: boolean
  /** True when the app already knows this person is a Powered by Cheese admin. */
  admin?: boolean
}>()
defineSlots<{ default?: () => unknown, help?: () => unknown }>()
const emit = defineEmits<{ 'sign-in': [], 'settings': [], 'sign-out': [how: CheeseSignOut], 'theme': [theme: CheeseTheme] }>()
const { cheese } = useAppConfig()
const { theme, set } = useCheeseTheme(t => emit('theme', t))
const initial = computed(() => props.user?.name.trim().charAt(0).toUpperCase() || '?')
const NuxtLink = resolveComponent('NuxtLink')
const adminHere = useCheeseAdmin()
const showAdmin = computed(() => !!cheese.admin && (props.admin || adminHere.value))
// An app with no sign-in, one scheme and nothing of its own to add has nothing to put in the menu.
const slots = useSlots()
const empty = computed(() => !props.user && props.noSignIn && cheese.scheme !== 'both' && !showAdmin.value && !slots.default && !slots.help)
const hasSettings = computed(() => !!props.user && !!(props.settingsTo || props.settings))
const appGroup = computed(() => hasSettings.value || !!slots.help || !!slots.default)
// Sign out here is sign out everywhere; signing out in another app ends this one's session too.
const signOutEverywhere = useCheeseSignOut()
function signOut() {
  signOutEverywhere()
  emit('sign-out', { everywhere: true })
}
useCheeseSessionGuard(() => props.user, () => emit('sign-out', { everywhere: false }))
// Signed in here: this app goes to the top of their apps, in every app's panel.
function remember() {
  if (props.user && cheese.app && !signedOutLast(document.cookie)) document.cookie = recentCookie(cheese.app, document.cookie, location.hostname)
}
onMounted(remember)
watch(() => !!props.user, remember)
</script>

<template>
  <CheesePopover v-if="!empty" class="cheese-account-menu" align="end" :label="user ? `${user.name}: profile and settings` : 'Profile and settings'">
    <template #trigger>
      <span v-if="user" class="ch-avatar">{{ initial }}</span>
      <svg v-else class="ch-nobody" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="9" r="3.6" /><path d="M5 19.5c1.2-3.4 4-5 7-5s5.8 1.6 7 5" /></svg>
    </template>
    <div v-if="user" class="ch-who">
      <span class="ch-avatar ch-big" aria-hidden="true">{{ initial }}</span>
      <span class="ch-names"><strong>{{ user.name }}</strong><small v-if="!localAccount || user.email">{{ [localAccount ? '' : 'Cheese ID', user.email].filter(Boolean).join(' · ') }}</small></span>
    </div>
    <component
      :is="signInTo ? NuxtLink : 'button'" v-else-if="!noSignIn" class="ch-signin"
      :to="signInTo" :type="signInTo ? undefined : 'button'" @click="emit('sign-in')"
    >
      {{ localAccount ? 'Sign in' : 'Continue with Cheese ID' }}
    </component>
    <div v-if="appGroup" class="ch-group" role="group" :aria-label="cheese.name || 'This app'">
      <p v-if="cheese.name" class="ch-head">{{ cheese.name }}</p>
      <component
        :is="settingsTo ? NuxtLink : 'button'" v-if="hasSettings" class="ch-row"
        :to="settingsTo" :type="settingsTo ? undefined : 'button'" @click="emit('settings')"
      >
        {{ cheese.name }} settings
      </component>
      <slot name="help" />
      <slot />
    </div>
    <div class="ch-group" role="group" aria-label="Everywhere">
      <p class="ch-head">Everywhere</p>
      <a v-if="user && !localAccount" class="ch-row" :href="`${cheese.home}${ACCOUNT_PATH}`"><span>Cheese ID and all settings</span><small>every app</small></a>
      <a v-if="showAdmin" class="ch-row" :href="cheese.admin"><span>Powered by Cheese admin</span><small>all apps</small></a>
      <a class="ch-row" :href="`${cheese.home}${feedbackPath(cheese.app)}`"><span>Send feedback</span><small v-if="cheese.name">about {{ cheese.name }}</small></a>
      <a v-if="cheese.support" class="ch-row" :href="cheese.support" target="_blank" rel="noopener noreferrer"><span>Buy me a coffee</span><small>supports every app<span class="ch-sr"> (opens in a new tab)</span></small></a>
      <div v-if="cheese.scheme === 'both'" class="ch-row ch-theme" role="group" aria-label="Appearance">
        <span>Appearance</span>
        <span class="ch-seg">
          <button
            v-for="t in THEMES" :key="t.id" type="button" data-keep-open
            :aria-pressed="theme === t.id" @click="set(t.id)"
          >{{ t.label }}</button>
        </span>
      </div>
    </div>
    <div v-if="user" class="ch-group">
      <button type="button" class="ch-row" @click="signOut">{{ localAccount ? 'Sign out' : 'Sign out of all apps' }}</button>
    </div>
  </CheesePopover>
</template>

<style scoped>
.ch-avatar { width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; background: var(--cheese-gold); color: var(--cheese-paper); font: 700 14px/1 var(--cheese-font-body); }
.ch-avatar.ch-big { width: 40px; height: 40px; font-size: 16px; flex: none; }
.ch-nobody { fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; }
.ch-who { display: flex; align-items: center; gap: 12px; padding: 8px; }
.ch-names { display: flex; flex-direction: column; min-width: 0; }
.ch-names strong { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
small { color: var(--cheese-quiet); font-size: 12px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ch-signin { box-sizing: border-box; display: flex; align-items: center; justify-content: center; width: 100%; min-height: 40px; margin: 0; padding: 0 12px; font: inherit; font-weight: 600; color: var(--cheese-gold); background: none; border: 1px solid var(--cheese-gold); border-radius: 8px; text-decoration: none; cursor: pointer; }
.ch-group { display: flex; flex-direction: column; gap: 2px; margin-top: 4px; padding-top: 4px; border-top: 1px solid var(--cheese-rule); }
.ch-group:first-child { margin-top: 0; padding-top: 0; border-top: 0; }
.ch-head { margin: 4px 8px 2px; color: var(--cheese-quiet); font-size: 12px; font-weight: 600; }
.ch-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.ch-row, .ch-group :slotted(a), .ch-group :slotted(button) {
  box-sizing: border-box; display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; min-height: 40px; margin: 0; padding: 0 8px;
  font: inherit; color: var(--cheese-ink); background: none; border: 0; border-radius: 8px; text-align: left; text-decoration: none; cursor: pointer;
}
a.ch-row:hover, button.ch-row:hover, .ch-group :slotted(a:hover), .ch-group :slotted(button:hover) { background: var(--cheese-hover); }
.ch-theme { cursor: default; }
.ch-seg { display: flex; gap: 2px; padding: 3px; border-radius: 10px; background: var(--cheese-hover); }
.ch-seg button { min-height: 28px; margin: 0; padding: 0 10px; font: inherit; font-size: 13px; font-weight: 600; color: var(--cheese-quiet); background: none; border: 0; border-radius: 7px; cursor: pointer; }
.ch-seg button[aria-pressed="true"] { background: var(--cheese-paper); color: var(--cheese-ink); box-shadow: 0 0 0 1px var(--cheese-rule); }
a:focus-visible, button:focus-visible { outline: 2px solid var(--cheese-gold); outline-offset: 2px; }
@media (pointer: coarse) {
  .ch-row, .ch-signin, .ch-group :slotted(a), .ch-group :slotted(button) { min-height: 44px; }
  .ch-seg button { min-height: 38px; min-width: 44px; }
}
</style>
