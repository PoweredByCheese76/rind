<script setup lang="ts">
const motif: CheeseMotif = useAppConfig().cheese.motif
</script>

<template>
  <CheeseBar>
    <template #account><CheeseSignIn :user="null" sign-in-to="/login" account-to="/account" /></template>
  </CheeseBar>
  <p>{{ motif }}</p>
  <CheeseFooter><NuxtLink to="/help">Help</NuxtLink></CheeseFooter>
</template>
