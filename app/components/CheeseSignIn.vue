<script setup lang="ts">
// The account slot's default: "Continue with Cheese ID" when signed out,
// the person's name (linking to the app's account page) when signed in.
// The app supplies both routes: Rind knows nothing about how it signs in.
// On a phone the button says "Sign in" so the bar stays on one line. Only one
// label is displayed at a time, so its accessible name is always the words shown.
defineProps<{ user?: { name: string } | null, signInTo: string, accountTo: string }>()
</script>

<template>
  <NuxtLink v-if="user" class="cheese-account" :to="accountTo">
    <span class="avatar" aria-hidden="true">{{ user.name.trim().charAt(0).toUpperCase() }}</span>
    <span>{{ user.name }}</span>
  </NuxtLink>
  <NuxtLink v-else class="cheese-signin" :to="signInTo">
    <span class="long">Continue with Cheese ID</span><span class="short">Sign in</span>
  </NuxtLink>
</template>

<style scoped>
.cheese-account, .cheese-signin { display: flex; align-items: center; gap: 8px; color: var(--cheese-ink); text-decoration: none; }
.avatar { width: 22px; height: 22px; border-radius: 50%; display: grid; place-items: center; background: var(--cheese-gold); color: var(--cheese-paper); font-size: 11px; font-weight: 600; }
.cheese-signin { border: 1px solid var(--cheese-gold); color: var(--cheese-gold); border-radius: 8px; padding: 4px 10px; font-weight: 600; }
a:focus-visible { outline: 2px solid var(--cheese-gold); outline-offset: 2px; }
.short { display: none; }
@media (max-width: 480px) { .long { display: none; } .short { display: inline; } }
/* Apple's HIG: 44x44pt touch targets. */
@media (pointer: coarse) { .cheese-account, .cheese-signin { box-sizing: border-box; min-width: 44px; min-height: 44px; justify-content: center; } }
</style>
