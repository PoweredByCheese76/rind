# Rind

The Powered by Cheese family layer: the bar every app on
[poweredbycheese.com](https://poweredbycheese.com) shares, and the design system their pages are
built from. An app keeps its accent, its cheese and the layout it needs.

Around the pages:

- **CheeseTopBar**: the one bar every app shares. Left edge: one mark, the app's own
  badge with a chevron (**CheeseAppGrid**; the family wedge on the home site), which opens where you can go: Home (poweredbycheese.com) always at the
  top, then every app in the family with its status, read from the home page's `/apps.json`
  (falling back to `app/utils/family.ts`). Nothing else (G, 2026-12-10): Help is in the account
  menu, and the policies are on the Help page. Then the app's name, which leads to its own first page (an app that fills `#brand` puts no second badge there). Middle: the app's own sections.
  Right edge: the app's own tools and the person (**CheeseAccount**): who they are, then five
  rows (G, 2026-12-09): **App Settings** (this app's settings page,
  `settings-to` or `@settings`), **Cheese Settings** (the Cheese Center,
  poweredbycheese.com/account: appearance, feedback and each app's section), **Profile** (the Cheese ID profile, `cheese.cheeseId` +
  `/ui/profile`), **Help** (`help-to`, else poweredbycheese.com/help#<app>), **Buy me a coffee**
  (`cheese.support`, a new tab; '' hides it), **Admin** for Powered by Cheese admins
  (`cheese.admin`: when the app passes `admin` or useCheeseAdmin says so) and **Sign out**
  (of every app). Signed out, "Continue with Cheese ID" replaces who they are and App
  Settings, Profile and Sign out are left out. Since v1.11.0 the menu takes no rows from the
  app: the bar's old `#help` and `#menu` slots are gone, and what they held belongs on the
  app's own pages. **CheeseHelp** is kept only so an older pin keeps building.
  **useCheeseAdmin** still tells a page whether this browser belongs to a Powered by Cheese
  admin (the admin app's `/api/whoami`, asked once every 10 minutes per app; the admin app
  must answer the app's origin with CORS and credentials); the menu's Admin row uses it.
- **CheeseSettings** (`useCheeseSettings`, `openCheeseSettings`): every app's App Settings,
  the way Chartbench has them (G, 2026-12-10): a panel over the page the person is on, the
  app's sections down the left (a strip along the top on a phone), one shown at a time, every
  control taking effect as it changes (no Save button); ✕, Escape or a click outside closes it
  and leaves the page as it was. The URL carries `?settings=<section>`, so a link such as
  `/?settings=alerts#quiet-hours` opens it at that section, scrolled to that part; an app's old
  `/settings` page becomes a redirect to one. It's a positioned layer (z-index 90), not a
  `<dialog>`, so the app's own dialogs (z-index 100 and up) open above it. Wire it with
  `<CheeseTopBar settings @settings="openCheeseSettings()">` and one
  `<CheeseSettings :sections="[{ id, label, dot? }]" title="<App> settings">` in the layout,
  a slot per section id (or the default slot, given `section`).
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
- **Single sign-on** (`shared/utils/sso.ts`, **useCheeseSignOut**, **useCheeseSessionGuard**):
  sign in once and every app follows; sign out once and every app is signed out. Built into
  CheeseTopBar's Sign out, so an app that uses the bar has the sign-out half for free.
- **CheeseBadge**: an app's signature cheese drawn in its accent.

In the pages, for an app that opts in (below, "The design system"): **CheeseButton**,
**CheeseField**, **CheeseSelect**, **CheeseCard**, **CheesePageHeader**, **CheeseEmpty**,
**CheeseTable**, **CheeseTabs**, **CheeseDialog**, **CheeseSheet**, **CheeseToast** (`useCheeseToast`, with `undo`), **CheeseDown**, **CheeseErrorPage**, **CheeseSkeleton**, **CheeseInfo**,
**CheeseGate** (the one sign-in screen) and **CheeseNoAccess**.

Without `cheese.system`, Rind's styles use only `--cheese-*` variables and scoped CSS, so they
never change an app's own look, whether it uses Nuxt UI, Tailwind or plain CSS.

## Installation

In the app's `nuxt.config.ts`:

```ts
export default defineNuxtConfig({ extends: ['github:PoweredByCheese76/rind#v1.18.0'] })
```

Pin an exact release: a build cache can't see a moved tag. The repository is public, so no token
is needed. In the app's `app.config.ts`:

```ts
export default defineAppConfig({
  cheese: {
    app: 'homefile',              // repository name, lowercase
    name: 'Homefile',
    motif: 'gouda',               // board gouda cheddar stilton emmental parmigiano morbier chevre neufchatel
    accent: { light: '#3d7a5f', dark: '#5da882' },
    scheme: 'both',               // or 'light' / 'dark' for an app with one look
    system: true,                 // the design system on the whole page
    density: 'normal',            // or 'compact' for a dense tool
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
unless `phone-nav` (a second row under the bar) or `phone-nav="bottom"`: a tab bar at the foot of
the screen, for two to five sections, each `<NuxtLink to="/"><svg …/>Today</NuxtLink>` (the icon
shows only there). The page and the toasts leave room for it; anything else of the app's on the
bottom edge adds `var(--cheese-foot)`. Nothing around the bar may have a `transform`, `filter` or
`backdrop-filter`, or the tab bar is placed against that instead of the screen. The bar also gives
the phone's browser its colour (`theme-color`) and keeps it in step with the Light or Dark choice:
an app with `cheese.system` drops its own `theme-color` tags. `#center` replaces the sections with free-form content (a chart's
symbol and price). `#tools` sits before the
avatar. `help-to` is the app's own help page (a route or an address); an app whose help is a
panel passes `help` and listens for `@help`. `guest-settings` keeps App Settings for someone
signed out, for an app whose settings live on the device. An app without routes leaves out
`sign-in-to` / `settings-to` and listens for `@sign-in` / `@settings` (with the `settings`
prop). `no-sign-in` is for an app with no accounts, `local-account` for one whose accounts are
its own rather than Cheese ID. `@theme` gives `'light'`,
`'dark'` or `'system'` on load when one was saved in another app or on the Cheese Center,
where the choice is made.

**Content Security Policy:** the app grid fetches `https://poweredbycheese.com/apps.json`, so
add `https://poweredbycheese.com` to the app's `connect-src`. The home page answers it with
`Access-Control-Allow-Origin`, so the browser lets any app read it; if the fetch fails, the
switcher shows the list in `app/utils/family.ts`.

The panel lists every app, to everyone: for someone signed in, the ones they have used first
(the last used at the top), then the rest; signed out, the ones open to everyone, those a
Cheese ID opens, then those by invitation. An admins' app is tagged "admins only" and an
invitation-only one "by invitation", except for admins. `cheese-apps` (a year, poweredbycheese.com) orders it: the names of the apps
they were signed in to, set by each app's bar. Who can open an app is `access` in `apps.json`
(`open`, `cheese-id`, `invite` or `admin`), or in `app/utils/family.ts` until the home page
says. The list only shows and tags: each app checks for itself. `news` in `apps.json` is the day
of an app's latest entry in the home page's What's new: for 30 days, or until they open it, Help
in the account menu has a dot.

## The design system

`system: true` puts the `--cheese-*` tokens on `<html>`, so they reach the app's own CSS too,
and gives the page its background, text and links in a layer any rule of the app's overrides.
The app's accent is the bar's underline, the primary button, links and the selected section.

| What | Token |
| --- | --- |
| Page, cards and bar, hover | `--cheese-page`, `--cheese-paper`, `--cheese-hover` |
| Text, quiet text, lines | `--cheese-ink`, `--cheese-quiet`, `--cheese-rule` |
| The app's accent, and text on it | `--cheese-accent`, `--cheese-on-accent` |
| Status only | `--cheese-good`, `--cheese-warn`, `--cheese-bad` |
| Space, in steps of 4px | `--cheese-space-1` (4px) to `-12` (48px) |
| Corners: controls, cards, status chips | `--cheese-radius` (8px), `--cheese-radius-card` (12px), `--cheese-radius-chip` |
| Control height | `--cheese-control`: 40px, 32px compact, 44px on touch |
| Type | `--cheese-text` (16px, 14px compact), `--cheese-font-body`; `--cheese-font-display` (Fraunces, served by the app) for the app's name and page titles only |

Light or dark follows the app, as the bar does. Numbers in columns use `class="num"` in a
CheeseTable, or `cheese-num`; a status is `<span class="cheese-chip warn">Due soon</span>`.

A signed-out page of an app that needs a Cheese ID is one component. `href` is the app's own
start route; an app that starts the sign-in in the page listens for `@sign-in` instead:

```vue
<CheeseGate
  href="/api/auth/cheese-id/start" note="By invitation." :error="problem"
  :points="['Jobs planned for you, with a reminder when one is due']" :image="{ src: '/shot.webp', alt: 'The dashboard', width: 960, height: 600 }"
/>
```

**CheeseSheet** is for an edit form or for details. On a phone it comes up from the foot of the
screen and is dragged by its top; on a wider screen it is a dialog in the middle, or with
`:modal="false"` a card down the right side (`--cheese-sheet-top` is where it starts):

```vue
<CheeseSheet v-model:open="editing" title="Edit item" keep :saving="saving" @save="save">…</CheeseSheet>
<CheeseSheet v-model:open="shown" v-model:detent="detent" title="ISS (ZARYA)" lede="Crewed station · 428 km" :modal="false">…</CheeseSheet>
```

Listening for `save` puts Cancel and Save in the header; `keep` stops a click outside, a drag or Escape
from losing what was typed. Beside a map or a chart the page stays live behind it, and it rests at
`peek`, `half` or `full`.

The states a page can be in, each one component: `<CheeseDown :retry="load" safe="Your list is safe." />`
when the app's server can't be reached (`banner` for a strip over a page that still shows something);
`<CheeseSkeleton />` while it loads (`kind` rows, cards or chart); `<CheeseEmpty first …>` for a first
visit, with one thing to do next. `useCheeseToast().undo('Removed', putItBack)` instead of asking
"Are you sure?". `<CheeseInfo>` folds a long explanation behind an ⓘ. An app without an `error.vue`
gets Rind's; one with its own puts `<CheeseErrorPage :error="error" />` inside it.

The tab's title is "Accounts · Cheddar" everywhere (`useHead({ title: 'Accounts' })`; the app's own
`titleTemplate` goes). `install: true` gives the app Rind's Home Screen icon, manifest and favicon,
drawn from its badge and accent by `node scripts/make-icons.mjs` into `public/cheese/<app>/`: the
app drops its own, its CSP needs `manifest-src 'self'`, and a proxy in front must serve `/cheese/`.

Keys are the same everywhere: "/" goes to the first visible element marked
`data-cheese-search` (a box is focused, a button pressed) and "?" lists the shortcuts, with any
the app adds through `useCheeseKeys([{ keys: 'n', does: 'Add an item' }])`.

⌘K (Ctrl K) goes anywhere: the bar's sections, every app, Cheese Settings and Help, and what the
app adds with `useCheesePlaces([{ label: 'Reports', to: '/reports' }])` (a getter for places that
change). An app with a ⌘K of its own sets `go: false`.

## Single sign-on

Cheese ID (Kanidm, auth.poweredbycheese.com) keeps the person's one session; each app keeps its
own on top. Kanidm has no "sign out of every app" (no `end_session_endpoint`, no back-channel
logout, as of 1.12), so the family keeps notes in cookies every app can read:

| Cookie | Where | Holds |
| --- | --- | --- |
| `cheese-signed-in` | poweredbycheese.com (every app) | when the person last signed in to any app through Cheese ID |
| `cheese-signed-out` | poweredbycheese.com (every app) | when the person last signed out of any app |
| `cheese-session` | the app's host | when this app's session began |
| `cheese-silent` | the app's host, until the browser closes | the sign-in this app last tried a silent sign-in for |

Values are Unix seconds. Any page on the domain can write them, so they can only end a session
or start a trip to Cheese ID, never sign anyone in; a time in the future is ignored.

**Signing out** (automatic with CheeseTopBar; an app's other Sign out buttons call
`useCheeseSignOut()()` first): Rind sets `cheese-signed-out`, clears `cheese-session`, and asks
Kanidm to end its session (`GET /ui/logout`, sent from the page: the apps are on Cheese ID's
site, so its cookie goes along). Then the app's `sign-out` handler ends its own session. Every
other app, when next opened or brought back into view, sees a session that began before
`cheese-signed-out` and emits `sign-out` itself (**useCheeseSessionGuard**, in CheeseAccount).

**Signing in.** Each app owns its Cheese ID sign-in (start route, callback, accounts). Two
things make it single sign-on:

1. **The callback sets the notes.** When a sign-in succeeds (the button or a silent one),
   add `signedInCookies(hostname, now, requestCookies)` to the response beside the app's own
   session cookie:

   ```ts
   const cookies = signedInCookies(getRequestURL(event).hostname, nowSeconds(), getRequestHeader(event, 'cookie'))
   for (const c of cookies) appendResponseHeader(event, 'set-cookie', c)
   ```

   (A layer's `shared/utils` is auto-imported in the app's server too.) Passing the request's
   cookies keeps the new time after any sign-out on record: the server's clock can be a
   second behind the device that signed out, and a session that looked older than that
   sign-out would end at once. An app on another stack sets the same two cookies, the
   same way; the table above has their shape.
2. **A silent sign-in follows sign-ins elsewhere.** A signed-out app tries `prompt=none` when
   `silentClaim(cookies)` gives a value, and first stores it with `silentClaimCookie(claim,
   hostname)`. That is once for each sign-in anywhere (so signing in to Cheddar brings Homefile
   along) and never while the person's last word was signing out. It replaces an app's own
   "once per browser session" and "signed out here" cookies. The callback treats
   `login_required` as "stay signed out", quietly.

Kanidm's own session lasts 30 days (`account-policy auth-expiry`, set by cheese-id), and so
should each app's.

### Signing out everywhere (every device)

The cookies reach one browser. For every device, the family keeps a sign-out record on the
Powered by Cheese admin (`/api/family/sign-outs`, called by apps' servers with `FAMILY_TOKEN`):
each sign-out has a number in order (`seq`), the person's Cheese ID subject (`sub`) and a time.
CheeseTopBar's `sign-out` says which it is: `{ everywhere: true }` from the Sign out button,
`{ everywhere: false }` from the session guard (already signed out elsewhere: record nothing).
Each app's server:

1. **On `everywhere`**, after ending its own session, calls `familySignOut(sub)`.
2. **Keeps a number on each session**: `familyLatest()` when it begins (if `null`, the newest
   number it last read; never 0).
3. **Reads the record every minute or so** (`familySignOutsSince(cursor)`) and ends the sessions
   of each `sub` there whose number is lower than the sign-out's.
4. **Refuses a stale Cheese ID sign-in**: `staleCheeseIdSession(claims.auth_time,
   await familyLastSignOut(sub))`. Kanidm's sign-out ends one browser's session, so another
   device's Cheese ID session outlives a sign-out; the app sends the page back, which ends that
   session and tries once more. `staleCheeseIdSignIn(claims)` does the asking in one call; the
   sign-in page calls `useCheeseIdStaleRetry()(start)`, which ends Kanidm's session on this device
   and calls `start` once per tab (false once tried: show a message).

Every helper fails open (a sign-in without `auth_time` too): with the admin down or no `FAMILY_TOKEN`, sign-in works and a sign-out
reaches the other devices once the record is back. Server only; `FAMILY_URL` defaults to
https://admin.poweredbycheese.com.

**Content Security Policy:** Sign out fetches Cheese ID, so add `https://auth.poweredbycheese.com`
to the app's `connect-src` (an app with `cheese.cheeseId: ''` doesn't). List the four cookies on
the app's privacy page.

## Usage

- `pnpm dev` shows the parts on their own (`.playground/`).
- `make ci` runs the checks (lint, typecheck, tests, secret scan), as in every app. `make consumer`
  typechecks `.consumer/`, a small app extending Rind from under `node_modules` as the apps do.
- Release: tag `v1.x.y` on `main`; each app moves its own pin. A breaking change is `v2`.

## Design

The family colour is the home page's gold. Each app keeps its accent; the badge draws its
cheese in it. Dark or light follows the app (`dark` class or `data-theme` on `<html>`, else
the system setting) unless `scheme` pins it. The plan behind this:
[The Cheese Board proposal](https://claude.ai/artifact/Nw9oHnfrhUjetDFHarFpoX).
