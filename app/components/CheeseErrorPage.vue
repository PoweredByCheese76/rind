<script setup lang="ts">
// The page for an address with nothing at it, and for a page that failed. An
// app without an error.vue of its own gets it through Rind's; one that wants
// its own bar around it puts this in its own error.vue.
const props = defineProps<{ error?: { statusCode?: number, status?: number } | null }>()
const { cheese } = useAppConfig()
const missing = computed(() => (props.error?.statusCode ?? props.error?.status ?? 404) === 404)
const title = computed(() => missing.value ? 'Page not found' : 'This page didn\'t load')
useHead({ title })
const reload = () => location.reload()
// Out of the error, not only to another address: Nuxt keeps showing this page until it is cleared.
const home = () => clearError({ redirect: '/' })
</script>

<template>
  <main class="cheese-error-page">
    <section>
      <CheeseBadge v-if="cheese.app" :motif="cheese.motif" color="var(--cheese-accent)" :size="40" aria-hidden="true" />
      <CheeseMark v-else :size="40" />
      <h1>{{ title }}</h1>
      <p v-if="missing">There's nothing at this address. It may have moved, or the link may have a typo.</p>
      <p v-else>Something went wrong on our side, not yours. What you had already saved is safe.</p>
      <CheeseButton v-if="!missing" kind="primary" block @click="reload">Try again</CheeseButton>
      <CheeseButton :kind="missing ? 'primary' : 'secondary'" block @click="home">Go to {{ cheese.app ? cheese.name : 'the home page' }}</CheeseButton>
      <CheeseButton v-if="cheese.app" kind="quiet" block :href="cheese.home">See all apps</CheeseButton>
    </section>
  </main>
</template>

<style scoped>
.cheese-error-page { box-sizing: border-box; display: grid; place-items: center; min-height: min(640px, calc(100dvh - 58px)); padding: 32px 16px; font: var(--cheese-text)/1.5 var(--cheese-font-body); }
section { box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; width: 100%; max-width: 384px; padding: 24px; color: var(--cheese-ink); background: var(--cheese-paper); border: 1px solid var(--cheese-rule); border-radius: var(--cheese-radius-card); }
h1 { margin: 0; color: var(--cheese-ink); font: 600 26px/1.15 var(--cheese-font-display); letter-spacing: normal; text-wrap: balance; }
p { margin: 0; color: var(--cheese-quiet); font-size: 15px; }
</style>
