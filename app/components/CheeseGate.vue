<script setup lang="ts">
// The one sign-in screen, the same in every app that needs a Cheese ID: the
// app's badge, "Sign in to <App>", one button, and one line of the app's own
// (`note`). `href` is the app's Cheese ID start route, a plain link on
// purpose: a client-side link to a server route would miss it. An app that
// starts the sign-in in the page leaves `href` out and listens for `sign-in`.
// `error` is why the last try failed. The slot is for a sign-in that only
// exists in development, under the button.
withDefaults(defineProps<{
  note?: string
  href?: string
  error?: string
  /** A sign-in under way: the button says so and waits. */
  loading?: boolean
}>(), { note: 'New here? You can create a Cheese ID on the next screen.', href: undefined, error: undefined })
defineEmits<{ 'sign-in': [] }>()
defineSlots<{ default?: () => unknown, note?: () => unknown }>()
const { cheese } = useAppConfig()
</script>

<template>
  <div class="cheese-gate">
    <section aria-labelledby="cheese-gate-title">
      <CheeseBadge :motif="cheese.motif" color="var(--cheese-accent)" :size="40" aria-hidden="true" />
      <h1 id="cheese-gate-title">Sign in to {{ cheese.name }}</h1>
      <p>{{ cheese.name }} uses your Cheese ID, the one account for every Powered by Cheese app.</p>
      <p v-if="error" class="ch-gate-error" role="alert">{{ error }}</p>
      <CheeseButton kind="primary" block :href="href" :loading="loading" @click="$emit('sign-in')">Continue with Cheese ID</CheeseButton>
      <p v-if="note || $slots.note" class="ch-gate-note"><slot name="note">{{ note }}</slot></p>
      <slot />
    </section>
  </div>
</template>

<style scoped>
.cheese-gate { box-sizing: border-box; display: grid; place-items: center; min-height: min(640px, calc(100dvh - 58px)); padding: 32px 16px; font: var(--cheese-text)/1.5 var(--cheese-font-body); }
section { box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; width: 100%; max-width: 384px; padding: 24px; color: var(--cheese-ink); background: var(--cheese-paper); border: 1px solid var(--cheese-rule); border-radius: var(--cheese-radius-card); }
h1 { margin: 0; color: var(--cheese-ink); font: 600 26px/1.15 var(--cheese-font-display); letter-spacing: normal; text-wrap: balance; }
p { margin: 0; color: var(--cheese-quiet); font-size: 15px; }
.ch-gate-note { font-size: 14px; }
.ch-gate-error { color: var(--cheese-bad); }
</style>
