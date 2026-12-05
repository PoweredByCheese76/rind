# Rind

The Powered by Cheese family layer. Every app on [poweredbycheese.com](https://poweredbycheese.com)
keeps its own pages, colours and layout; Rind adds what they share around the edges:

- **CheeseTopBar**: the one bar every app shares. Left edge: the app grid (**CheeseAppGrid**:
  every app in the family with its status, read from the home page's `/apps.json`, falling
  back to `app/utils/family.ts`), then the app's cheese and name. Middle: the app's own
  sections. Right edge: the app's own tools and the person (**CheeseAccount**: who they are,
  the shared account page on poweredbycheese.com, this app's settings, the light/dark choice,
  the shared Terms, Privacy, Content policy and Contact pages, Sign out). For Powered by
  Cheese admins (Cheese ID's `pbc_admins` group) it also links the shared admin,
  admin.poweredbycheese.com (`cheese.admin`): shown when the app passes `admin` (from its
  token's `groups` claim) or when the admin app's `/api/whoami` says so for this browser
  (**useCheeseAdmin**, asked once every 10 minutes per app; the admin app must answer the app's
  origin with CORS and credentials).
- **useCheeseTheme**: the light/dark/auto choice, kept in one cookie on poweredbycheese.com so
  it follows the person from app to app. Rind keeps the choice; the app applies it (`@theme`).
- **CheeseMenu**: the older pull-down from the Powered by Cheese mark (home, all apps, policies,
  an account slot). Kept so an app on an older pin keeps building; new work uses CheeseTopBar.
- **CheeseBar** and **CheeseSwitcher**: the older separate family bar. Kept so an app on an
  older pin keeps building; new work uses CheeseMenu.
- **CheeseFooter**: the same shared links as a footer, after any links the app adds. The
  family apps dropped it in v1.0.4 (G: the apps' own pages already say enough at the
  bottom; the menu carries the shared links); kept so an older pin keeps building.
- **CheeseSignIn**: "Continue with Cheese ID" or the signed-in name.
- **CheeseBadge**: an app's signature cheese drawn in its accent.

Rind's styles use only `--cheese-*` variables and scoped CSS, so they never change an app's
own look, whether it uses Nuxt UI, Tailwind or plain CSS.

## Installation

In the app's `nuxt.config.ts`:

```ts
export default defineNuxtConfig({ extends: ['github:PoweredByCheese76/rind#v1'] })
```

The repository is public, so no token is needed. In the app's `app.config.ts`:

```ts
export default defineAppConfig({
  cheese: {
    app: 'homefile',              // repository name, lowercase
    name: 'Homefile',
    motif: 'gouda',               // board gouda cheddar stilton emmental parmigiano morbier chevre
    accent: { light: '#3b6b96', dark: '#5a9bcb' },
    scheme: 'both',               // or 'light' / 'dark' for an app with one look
  },
})
```

Then make the bar the app's header:

```vue
<CheeseTopBar :user="me" sign-in-to="/login" settings-to="/settings" @sign-out="signOut" @theme="applyTheme">
  <NuxtLink to="/">Overview</NuxtLink>
  <NuxtLink to="/accounts">Accounts</NuxtLink>
  <template #tools><AppBell /></template>
</CheeseTopBar>
<slot />
```

`user` is `{ name, email? }` or null. Links in the default slot are the app's sections
(`aria-current="page"` or class `on` marks the current one); below 720px they are hidden
unless `phone-nav`, since apps keep their own phone tab bar. `#center` replaces the sections with free-form content (a chart's
symbol and price). `#tools` sits before the
avatar, `#menu` adds rows to the account menu. An app without routes leaves out
`sign-in-to` / `settings-to` and listens for `@sign-in` / `@settings` (with the `settings`
prop). `no-sign-in` is for an app with no accounts, `local-account` for one whose accounts are
its own rather than Cheese ID. `@theme` gives `'light'`,
`'dark'` or `'system'` when the person picks one, and on load when one was saved in
another app; an app pinned to one scheme gets no appearance row.

**Content Security Policy:** the app grid fetches `https://poweredbycheese.com/apps.json`, so
add `https://poweredbycheese.com` to the app's `connect-src`. The home page answers it with
`Access-Control-Allow-Origin`, so the browser lets any app read it; if the fetch fails, the
switcher shows the list in `app/utils/family.ts`.

## Usage

- `pnpm dev` shows the parts on their own (`.playground/`).
- `make ci` runs the checks (lint, typecheck, tests, secret scan), as in every app. `make consumer`
  typechecks `.consumer/`, a small app extending Rind from under `node_modules` as the apps do.
- Release: tag `v1.x.y` and move the `v1` tag; apps follow `#v1`. A breaking change is `v2`.

## Design

The family colour is the home page's gold. Each app keeps its accent; the badge draws its
cheese in it. Dark or light follows the app (`dark` class or `data-theme` on `<html>`, else
the system setting) unless `scheme` pins it. The plan behind this:
[The Cheese Board proposal](https://claude.ai/artifact/Nw9oHnfrhUjetDFHarFpoX).
