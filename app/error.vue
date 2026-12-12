<script setup lang="ts">
// The error page of an app that has none of its own: the family's bar, with no
// one in it (who is signed in is the app's to say), and CheeseErrorPage.
import type { NuxtError } from '#app'

defineProps<{ error: NuxtError }>()
// The app applies the shared Light or Dark choice in its own layout, which isn't here.
function apply(theme: 'light' | 'dark' | 'system') {
  const root = document.documentElement
  root.classList.remove('light', 'dark')
  if (theme === 'system') delete root.dataset.theme
  else {
    root.dataset.theme = theme
    root.classList.add(theme)
  }
}
</script>

<template>
  <div>
    <CheeseTopBar no-sign-in @theme="apply" />
    <CheeseErrorPage :error="error" />
  </div>
</template>
