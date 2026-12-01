// A page to see Rind on its own: `pnpm dev`. @nuxt/eslint is here, not in the
// layer, so apps that extend Rind don't get it.
export default defineNuxtConfig({
  extends: ['..'],
  modules: ['@nuxt/eslint'],
  compatibilityDate: '2026-11-01',
  devtools: { enabled: false },
})
