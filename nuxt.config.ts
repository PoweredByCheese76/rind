// The Powered by Cheese family layer. An app adds
//   extends: ['github:PoweredByCheese76/rind#v1']
// to its nuxt.config.ts and names itself in app.config.ts (see README.md).
// Rind only adds things around an app's pages; it never restyles them.
import { fileURLToPath } from 'node:url'

export default defineNuxtConfig({
  // An absolute path: a relative one would resolve against the app, not Rind.
  css: [fileURLToPath(new URL('./app/assets/cheese.css', import.meta.url))],
})
