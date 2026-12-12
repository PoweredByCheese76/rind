// Defaults. Each app overrides `cheese` in its own app.config.ts; the fields
// are described in app/types/cheese.d.ts.
export default defineAppConfig({
  cheese: {
    app: '',
    name: '',
    motif: 'board',
    accent: { light: '#8A5A00', dark: '#F5C04A' },
    scheme: 'both',
    system: false,
    density: 'normal',
    install: false,
    go: true,
    home: 'https://poweredbycheese.com',
    appsUrl: 'https://poweredbycheese.com/apps.json',
    admin: 'https://admin.poweredbycheese.com',
    cheeseId: 'https://auth.poweredbycheese.com',
    support: 'https://buymeacoffee.com/poweredbycheese',
  },
})
