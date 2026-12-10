<script setup lang="ts">
// The right edge of the top bar: the person. Signed in, their initial opens
// one short menu that is the same in every app (G, 2026-12-09: "App Settings", "Cheese Settings", Profile, Help and
// Sign-out; everything else is on a page):
//   App Settings     this app's own settings page (`settings-to`, or `settings`)
//   Cheese Settings  the Cheese Center, poweredbycheese.com/account: appearance,
//                    feedback and each app's section
//   Profile          their Cheese ID profile (name and email)
//   Help             this app's help (`help-to`, or `help` and the `help`
//                    event for a panel), else its section of the Cheese
//                    Center's Help and legal page
//   Buy me a coffee  `cheese.support`, a new tab ('' hides it)
//   Admin            the Powered by Cheese admin, for admins only (G,
//                    2026-12-09: coffee and admin belong in this menu too)
//   Sign out         of every app and of Cheese ID (of this app alone with
//                    `local-account`)
// Signed out, "Continue with Cheese ID" takes the place of who they are, and
// the rows that need an account (App Settings, Profile, Sign out) are left
// out (App Settings stays with `guest-settings`). An app with no settings
// page has no App Settings row.
//
// The app supplies what only it knows: `user`, where its sign-in, settings
// and help live (a route or address, or leave sign-in and settings out and
// listen for `sign-in` / `settings`), and what signing out does (`sign-out`).
// `theme` is emitted once on load when a light/dark choice was saved in
// another app or in the Cheese Center (the choice itself is made there).
// Sign out signs the person out of every app and of Cheese ID
// (useCheeseSignOut), then emits `sign-out` with `{ everywhere: true }` for
// the app's own, whose server then records the sign-out for every device
// (README, "Signing out everywhere"); when they signed out in another app,
// this one emits `sign-out` with `{ everywhere: false }` on its own.
import type { CheeseTheme } from '../utils/theme'
import { ACCOUNT_PATH, HELP_PATH } from '../utils/family'
import { recentCookie } from '../utils/recent'
import type { CheeseSignOut } from '../../shared/utils/sso'

const props = defineProps<{
  user?: { name: string, email?: string } | null
  signInTo?: string
  settingsTo?: string
  /** True when the app opens its settings itself, on `settings`, instead of at a route. */
  settings?: boolean
  /** This app's own help: a route ('/help') or an address. Left out, Help opens the app's section of the Cheese Center's help. */
  helpTo?: string
  /** True when the app opens its help itself, on `help` (a panel), instead of at a route. */
  help?: boolean
  /** True when the app's settings work signed out too (kept on the device), so App Settings shows for a guest. */
  guestSettings?: boolean
  /** For an app with no sign-in at all. */
  noSignIn?: boolean
  /** For an app whose accounts are its own, not Cheese ID: plain "Sign in", and no Cheese ID profile. */
  localAccount?: boolean
  /** True when the app already knows this person is a Powered by Cheese admin. */
  admin?: boolean
}>()
const emit = defineEmits<{ 'sign-in': [], 'settings': [], 'help': [], 'sign-out': [how: CheeseSignOut], 'theme': [theme: CheeseTheme] }>()
const { cheese } = useAppConfig()
useCheeseTheme(t => emit('theme', t))
const initial = computed(() => props.user?.name.trim().charAt(0).toUpperCase() || '?')
const NuxtLink = resolveComponent('NuxtLink')
const hasSettings = computed(() => (!!props.user || props.guestSettings) && !!(props.settingsTo || props.settings))
const centerHref = `${cheese.home}${ACCOUNT_PATH}`
const profileHref = `${cheese.cheeseId}/ui/profile`
const helpHref = computed(() => props.helpTo || `${cheese.home}${HELP_PATH}${cheese.app ? `#${cheese.app}` : ''}`)
// A route goes through the app's router; an address is a plain link.
// Admins: when the app says so (`admin`, from its Cheese ID groups claim) or the admin app does (useCheeseAdmin).
const adminHere = useCheeseAdmin()
const showAdmin = computed(() => !!cheese.admin && (props.admin || adminHere.value))
const helpInApp = computed(() => !!props.helpTo && props.helpTo.startsWith('/'))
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
  <CheesePopover class="cheese-account-menu" align="end" :label="user ? `${user.name}: profile and settings` : 'Profile and settings'">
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
    <div class="ch-group">
      <component
        :is="settingsTo ? NuxtLink : 'button'" v-if="hasSettings" class="ch-row"
        :to="settingsTo" :type="settingsTo ? undefined : 'button'" @click="emit('settings')"
      >
        App Settings
      </component>
      <a class="ch-row" :href="centerHref">Cheese Settings</a>
      <a v-if="user && !localAccount" class="ch-row" :href="profileHref">Profile</a>
      <button v-if="help && !helpTo" type="button" class="ch-row" @click="emit('help')">Help</button>
      <NuxtLink v-else-if="helpInApp" class="ch-row" :to="helpTo">Help</NuxtLink>
      <a v-else class="ch-row" :href="helpHref">Help</a>
      <a v-if="cheese.support" class="ch-row" :href="cheese.support" target="_blank" rel="noopener noreferrer">Buy me a coffee<span class="ch-sr"> (opens in a new tab)</span></a>
      <a v-if="showAdmin" class="ch-row" :href="cheese.admin">Admin</a>
    </div>
    <div v-if="user" class="ch-group">
      <button type="button" class="ch-row" @click="signOut">Sign out</button>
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
.ch-row {
  box-sizing: border-box; display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; min-height: 40px; margin: 0; padding: 0 8px;
  font: inherit; color: var(--cheese-ink); background: none; border: 0; border-radius: 8px; text-align: left; text-decoration: none; cursor: pointer;
}
.ch-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
a.ch-row:hover, button.ch-row:hover { background: var(--cheese-hover); }
a:focus-visible, button:focus-visible { outline: 2px solid var(--cheese-gold); outline-offset: 2px; }
@media (pointer: coarse) {
  .ch-row, .ch-signin { min-height: 44px; }
}
</style>
