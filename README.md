# Rind

The Powered by Cheese family layer. Every app on [poweredbycheese.com](https://poweredbycheese.com)
keeps its own pages, colours and layout; Rind adds what they share around the edges:

- **CheeseMenu**: the Powered by Cheese mark, placed at the start of the app's own header.
  Clicking it opens a pull-down with the home link, every app in the family with its status
  (read from the home page's `/apps.json`, falling back to `app/utils/family.ts`), the
  shared Terms, Privacy, Content policy and Contact pages on poweredbycheese.com
  (`LEGAL_LINKS`), and an account slot. One header per app, not a family bar stacked above the app's.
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

Then put the menu in the app's own header, before its logo:

```vue
<header class="app-header">
  <CheeseMenu>
    <template #account><CheeseSignIn :user="me" sign-in-to="/login" account-to="/settings" /></template>
  </CheeseMenu>
  <AppLogo />
  ...
</header>
<slot />
```

**Content Security Policy:** the menu fetches `https://poweredbycheese.com/apps.json`, so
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
