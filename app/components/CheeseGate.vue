<script setup lang="ts">
// The one sign-in screen, the same in every app that needs a Cheese ID: the
// app's badge, "Sign in to <App>", one button, and one line of the app's own
// (`note`). `href` is the app's Cheese ID start route, a plain link on
// purpose: a client-side link to a server route would miss it. An app that
// starts the sign-in in the page leaves `href` out and listens for `sign-in`.
// `points` says what the app does for someone new, in up to three short lines,
// and `image` shows it (`{ src, alt, width, height }`): beside the sign-in on a
// wide screen, under it on a phone, so the button is always on the first screen.
// `error` is why the last try failed. The slot is for a sign-in that only
// exists in development, under the button.
withDefaults(defineProps<{
  note?: string
  href?: string
  error?: string
  points?: string[]
  image?: { src: string, alt: string, width: number, height: number }
  /** A sign-in under way: the button says so and waits. */
  loading?: boolean
}>(), { note: 'New here? You can create a Cheese ID on the next screen.', href: undefined, error: undefined, points: undefined, image: undefined })
defineEmits<{ 'sign-in': [] }>()
defineSlots<{ default?: () => unknown, note?: () => unknown }>()
const { cheese } = useAppConfig()
const where = cheese.cheeseId.replace(/^https?:\/\//, '')
</script>

<template>
  <div class="cheese-gate" :class="{ 'has-more': points?.length || image }">
    <section aria-labelledby="cheese-gate-title">
      <CheeseBadge :motif="cheese.motif" color="var(--cheese-accent)" :size="40" aria-hidden="true" />
      <h1 id="cheese-gate-title">Sign in to {{ cheese.name }}</h1>
      <p>{{ cheese.name }} uses your Cheese ID, the one account for every Powered by Cheese app.</p>
      <p v-if="error" class="ch-gate-error" role="alert">{{ error }}</p>
      <CheeseButton kind="primary" block :href="href" :loading="loading" @click="$emit('sign-in')">Continue with Cheese ID</CheeseButton>
      <p v-if="where" class="ch-gate-note">You'll sign in at {{ where }} and come straight back here.</p>
      <p v-if="note || $slots.note" class="ch-gate-note"><slot name="note">{{ note }}</slot></p>
      <slot />
    </section>
    <aside v-if="points?.length || image" :aria-label="`What ${cheese.name} does`">
      <ul v-if="points?.length"><li v-for="p in points" :key="p">{{ p }}</li></ul>
      <img v-if="image" v-bind="image" loading="lazy" decoding="async">
    </aside>
  </div>
</template>

<style scoped>
.cheese-gate { box-sizing: border-box; display: grid; place-items: center; min-height: min(640px, calc(100dvh - 58px)); padding: 32px 16px; font: var(--cheese-text)/1.5 var(--cheese-font-body); }
section { box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; width: 100%; max-width: 384px; padding: 24px; color: var(--cheese-ink); background: var(--cheese-paper); border: 1px solid var(--cheese-rule); border-radius: var(--cheese-radius-card); }
h1 { margin: 0; color: var(--cheese-ink); font: 600 26px/1.15 var(--cheese-font-display); letter-spacing: normal; text-wrap: balance; }
p { margin: 0; color: var(--cheese-quiet); font-size: 15px; }
.ch-gate-note { font-size: 14px; }
.ch-gate-error { color: var(--cheese-bad); }
.has-more { gap: 32px; }
aside { box-sizing: border-box; width: 100%; max-width: 384px; }
ul { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }
li { position: relative; padding-left: 28px; color: var(--cheese-ink); font-size: 17px; line-height: 1.4; text-wrap: pretty; }
/* A tick, in the app's accent. */
li::before { content: ""; position: absolute; left: 4px; top: .3em; width: 6px; height: 11px; border: solid var(--cheese-accent); border-width: 0 2px 2px 0; transform: rotate(40deg); }
img { display: block; width: 100%; height: auto; margin-top: 20px; border: 1px solid var(--cheese-rule); border-radius: var(--cheese-radius-card); }
@media (min-width: 880px) {
  .has-more { grid-template-columns: minmax(0, 384px) minmax(0, 560px); justify-content: center; gap: 56px; }
  .has-more aside { max-width: none; }
}
</style>
