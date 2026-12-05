<script setup lang="ts">
const motif: CheeseMotif = useAppConfig().cheese.motif
const me = { name: 'Brie', email: 'brie@example.com' }
function apply(theme: 'light' | 'dark' | 'system') { return theme }
</script>

<template>
  <CheeseTopBar :user="me" sign-in-to="/login" settings-to="/settings" @sign-out="() => {}" @theme="apply">
    <NuxtLink to="/">Home</NuxtLink>
    <template #tools><NuxtLink to="/help">Help</NuxtLink></template>
  </CheeseTopBar>
  <CheeseBar>
    <template #account><CheeseSignIn :user="null" sign-in-to="/login" account-to="/account" /></template>
  </CheeseBar>
  <p>{{ motif }}</p>
  <CheeseFooter><NuxtLink to="/help">Help</NuxtLink></CheeseFooter>
</template>
