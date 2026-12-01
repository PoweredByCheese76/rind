// The Powered by Cheese family layer. An app adds
//   extends: ['github:PoweredByCheese76/rind#v1']
// to its nuxt.config.ts and names itself in app.config.ts (see README.md).
// Rind only adds things around an app's pages; it never restyles them.
import { fileURLToPath } from 'node:url'

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url))

export default defineNuxtConfig({
  // Absolute paths: a relative one would resolve against the app, not Rind.
  css: [here('./app/assets/cheese.css')],
  hooks: {
    // Rind's global types (CheeseMotif, CheeseConfig, the app.config
    // augmentation). An app that extends Rind from GitHub gets it under
    // node_modules, which the app's tsconfig excludes, so the types are
    // referenced directly instead of left to its include patterns.
    'prepare:types'({ references }) {
      references.push({ path: here('./app/types/cheese.d.ts') })
    },
  },
})
