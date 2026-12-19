// The types Rind shares with the apps that extend it. A layer's app/ is part
// of every extending app's TypeScript project, so these reach them too.

declare global {
  /** An app's signature cheese: the motif its badge draws (app/utils/motifs.ts). */
  type CheeseMotif = 'board' | 'gouda' | 'cheddar' | 'stilton' | 'emmental' | 'parmigiano' | 'morbier' | 'chevre' | 'brie' | 'neufchatel'

  /** `cheese` in app.config.ts (defaults in Rind's app/app.config.ts). */
  interface CheeseConfig {
    /** The app's id: its repository name in PoweredByCheese76 (lowercase). */
    app: string
    /** The name shown in the bar, as the app writes it. */
    name: string
    /** Its signature cheese, and the motif its badge draws. */
    motif: CheeseMotif
    /** The app's own accent, light and dark. The badge is drawn in it. */
    accent: { light: string, dark: string }
    /** 'both' follows the app's light/dark choice; 'light' or 'dark' pins Rind's parts. */
    scheme: 'both' | 'light' | 'dark'
    /** Put the Cheese design system's tokens and page baseline on the whole app (cheese.css); false leaves the app's look alone. */
    system: boolean
    /** 'compact' is for dense tools: 14px text and 32px controls (44px on touch). Needs `system`. */
    density: 'normal' | 'compact'
    /** Rind's Home Screen icon, manifest and favicon for this app (public/cheese/<app>/), in place of the app's own files. Needs `app`. */
    install: boolean
    /** ⌘K goes anywhere (CheeseGo); false for an app with a ⌘K of its own. Needs `system`. */
    go: boolean
    /** The family home page and the shared pages. */
    home: string
    /** Where the app switcher reads the list of apps (served by the home page). */
    appsUrl: string
    /** The Powered by Cheese admin, offered in the account menu to admins; '' never offers it. */
    admin: string
    /** Cheese ID, whose session Sign out ends (useCheeseSignOut); '' leaves it alone. */
    cheeseId: string
    /** "Buy me a coffee" in the account menu (opens in a new tab); '' hides it. */
    support: string
  }
}

declare module 'nuxt/schema' {
  interface AppConfigInput { cheese?: Partial<CheeseConfig> }
  interface AppConfig { cheese: CheeseConfig }
}

export {}
