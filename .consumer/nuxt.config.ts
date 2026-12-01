// An app as the family sees Rind: extended from a copy under node_modules,
// where `github:` extends put it and the app's tsconfig excludes it.
// `make consumer` copies the layer in and typechecks this app.
export default defineNuxtConfig({
  extends: ['./node_modules/rind'],
  compatibilityDate: '2026-11-01',
  devtools: { enabled: false },
})
