<script setup lang="ts">
// Signed in, but this app isn't open to them: says so plainly, who they are
// signed in as, and the two ways on. `request` is a link to ask for access.
defineProps<{ email?: string, note?: string, request?: string }>()
defineEmits<{ 'sign-out': [] }>()
const { cheese } = useAppConfig()
</script>

<template>
  <div class="cheese-no-access">
    <section aria-labelledby="cheese-no-access-title">
      <CheeseBadge :motif="cheese.motif" color="var(--cheese-accent)" :size="40" aria-hidden="true" />
      <h1 id="cheese-no-access-title">You don't have access to {{ cheese.name }}</h1>
      <p v-if="email">You're signed in as {{ email }}.</p>
      <p v-if="note">{{ note }}</p>
      <CheeseButton v-if="request" kind="primary" block :href="request">Request an invite</CheeseButton>
      <CheeseButton block :href="cheese.home">See all apps</CheeseButton>
      <CheeseButton kind="quiet" block @click="$emit('sign-out')">Use another account</CheeseButton>
    </section>
  </div>
</template>

<style scoped>
.cheese-no-access { box-sizing: border-box; display: grid; place-items: center; min-height: min(640px, calc(100dvh - 58px)); padding: 32px 16px; font: var(--cheese-text)/1.5 var(--cheese-font-body); }
section { box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; width: 100%; max-width: 384px; padding: 24px; color: var(--cheese-ink); background: var(--cheese-paper); border: 1px solid var(--cheese-rule); border-radius: var(--cheese-radius-card); }
h1 { margin: 0; color: var(--cheese-ink); font: 600 26px/1.15 var(--cheese-font-display); letter-spacing: normal; text-wrap: balance; }
p { margin: 0; color: var(--cheese-quiet); font-size: 15px; }
</style>
