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

<!-- powered-by-cheese-rules: start (from platform RULES.md, queue/rules-sync.sh; edit there) -->
## Powered by Cheese rules (every repo)

Kept in PoweredByCheese76/platform RULES.md and copied into each repo's CLAUDE.md by platform's queue/rules-sync.sh: change them there, never in an app's copy. They hold for cloud sessions too, which never see ~/dev/CLAUDE.md.

### How work moves
- Branch, PR, CI on the mini's runners. Claude merges its own PRs and Renovate's once CI is green, workflow changes included, then makes sure main's run deploys. Never a red PR, never another thread's, never G's own hand-made ones.
- After every push, check that CI started on the new head. After any merge, rebase your other open PRs in that repo. A PR you open is yours until merged or closed with a reason: never leave one stalled, least of all while G is away.
- G doesn't type commands. Anything that must run on the mini as G: one script that does all of it and deletes itself once it has worked.
- Leave nothing behind. When the work is done, delete its scripts, logs, screenshots, drafts and test files (in the artifacts folder and anywhere else), and any script G turned out not to need. Keep only what something running, a document or an open task still uses, and say what and why.
- Rind release tags: push them; no need to ask.

### Always ask G first
- A production migration that drops or rewrites data.
- Anything touching money or trading (Chartbench Real mode, Cheddar's bank links).
- Loosening a security check: audits, scans, the 7-day minimum release age, CSP, TLS.
- Adding someone to an admin or limited Cheese ID group, or creating an admin account.
- A new paid service or account, or anything sent outside the project in G's name.

### Standing rules
- TLS on every connection, internal and tailnet ones too.
- Cheese ID is the only sign-in in every app. Admins live only in Cheese ID's `pbc_admins`.
- Before changing or deleting data: a NAS backup, never more than 3 per app. Then delete unused data and code rather than keep it.
- Clean up Docker data you create (containers, images, volumes), on the mini and in CI.
- A credential is copied from its source (the service, or the mini's secrets store), never from a local `.env`, and tested before it's called working.
- G uses every app in an iPhone Safari tab, never from the Home Screen: test phone layouts that way, and send what must reach G by email.
- App AI features use the mini's local model, not a paid API.
- Never skip, disable or quarantine a test to get green: fix the cause.

### Done means
1. Merged, and main's run deployed it (or the reason it doesn't deploy is said).
2. The live check passed, and the signed-in screens were looked at where the change shows there.
3. Every new or copied credential was tested against its service.
4. A NAS backup was taken first if data changed.
5. Project notes updated with anything a later session would otherwise ask G again.
6. Its one-time scripts and scratch files are gone.
7. Anything not verified is named, with why.
<!-- powered-by-cheese-rules: end -->
