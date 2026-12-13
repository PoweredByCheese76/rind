# Rind

The Powered by Cheese family layer (a Nuxt 4 layer apps extend from `github:PoweredByCheese76/rind#v1.x.y`). Usage and design: README.md.
~/dev/CLAUDE.md applies too. This repository is public: nothing private goes in it.

## Stack
Nuxt 4 layer (components, composables, utils, app.config defaults, `--cheese-*` CSS) · `.playground/` to see it · vitest · shared CI from PoweredByCheese76/platform (`ci.mk`, `ci.env`: no images, no deploy).

## Commands
- `pnpm dev` (the playground) · `pnpm lint` · `pnpm typecheck` (`nuxt typecheck .playground`) · `pnpm test` · `make consumer` (typechecks `.consumer/`, an app extending a copy of Rind under node_modules) · `make ci` for every check.

## Workflow
- Branch, PR, CI on the Mac's org runner; a PR that touches `.github/workflows/` is merged by Claude with `gh pr merge --squash` once green.
- Release: change `VERSION` in the PR (semver; a breaking change is 2.0.0). Once main is green, the shared CI tags `v<VERSION>` itself (ci.env `RELEASE=true`): never push a tag by hand. Every app pins an exact tag and Renovate opens the bump. Leave `v1` where it is unless G asks.

## Gotchas
- The design system is opt-in (`cheese.system`): a rule that reaches an app's own elements goes under `.cheese-app`, in `@layer cheese`, at zero specificity (`:where`), so the app always wins. Global class names are `cheese-*`; `ch-*` is for classes inside a component's scoped styles.
- The dark tokens are written four times in cheese.css (two for the bar, two for the page: a chosen theme and the system's). Change them together; test/system.test.ts checks the page's pair and every accent's contrast.
- `test/system-browser.test.ts` builds `.playground` and drives it in Chromium: stop `pnpm dev` first.
- CheeseGate's `href` is a plain link, never a NuxtLink: the apps' Cheese ID start routes are server routes.
- `cheese-apps` (the apps someone has been signed in to, last used first) is set by the bar and only orders tiles (every app is always listed, G 2026-12-10); list it with the family's cookies on the privacy page.
- Shared types (`CheeseMotif`, `CheeseConfig`, the `cheese` app config) live in `app/types/cheese.d.ts`, referenced from nuxt.config.ts's `prepare:types` hook: an app extending from GitHub gets Rind under node_modules, which its tsconfig excludes, so nothing in `app/` that isn't imported reaches its TypeScript project. `make consumer` checks this.
- Paths in the layer's nuxt.config.ts must be absolute (`fileURLToPath(new URL(..., import.meta.url))`): relative ones resolve against the app. Don't import `@nuxt/kit` there: apps pulling the layer with giget don't install its dependencies.
- The switcher fetches the home page's `/apps.json` from another origin: poweredbycheese.com must answer it with `Access-Control-Allow-Origin`, or every app logs a CORS error and the switcher falls back to `FAMILY`.
- `@nuxt/eslint` is in the playground's config only, so `eslint.config.mjs` imports `.playground/.nuxt/eslint.config.mjs` (made by `pnpm install`'s `nuxt prepare .playground`).
- On touch screens (`pointer: coarse`) every control in the bar, switcher and footer is at least 44x44 (Apple's HIG); desktop keeps the compact sizes. Use `box-sizing: border-box` with `min-height` on padded links. homefile's phone-sweep test checks it.
- Kanidm 1.12 has no end_session/back-channel logout: single sign-out is the family cookies in shared/utils/sso.ts plus a no-cors GET to Kanidm's /ui/logout (same site, so its Lax cookie goes along). test/sso-browser.test.ts proves it in Chromium (needs Playwright's Chromium and openssl on the runner).
- A layer's `shared/utils` is auto-imported in the app and its Nitro server; `make consumer` copies `shared/` too and typechecks `.consumer/server/`.
- After changing a motif or an accent, or adding an app to `FAMILY`, run `node scripts/make-icons.mjs` and commit `public/cheese/`; test/icons.test.ts fails while they are out of step. Files in the layer's `public/` are served by every app.
- The server's `theme-color` tags and the browser's are handled apart (useCheeseBrowserBar): useHead on both sides leaves two pairs once the colour changes.
