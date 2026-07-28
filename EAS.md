# EAS builds (per club)

One mobile codebase, many store listings. Each EAS profile sets `TENANT_*` env vars that `app.config.ts` reads at build time.

## Profiles

| Profile | Purpose |
|---------|---------|
| `development` | Dev client, default slug `demo` |
| `preview` | Internal distribution |
| `production` | Store build base |
| `demo-preview` | Demo club preview (bundle `.dev`) |
| `demo-production` | Demo club production listing |

## Add another club

1. Seed / onboard the tenant in the API (`slug` must match).
2. Copy a profile in `apps/mobile/eas.json`:

```json
"acme-production": {
  "extends": "production",
  "env": {
    "TENANT_SLUG": "acme",
    "TENANT_APP_NAME": "Acme Club",
    "TENANT_BUNDLE_ID": "com.acme.club",
    "TENANT_APP_SCHEME": "acmeclub",
    "TENANT_PRIMARY": "#E11D48",
    "TENANT_SPLASH_BG": "#E11D48",
    "EXPO_PUBLIC_DEFAULT_CLUB_SLUG": "acme",
    "EAS_PROJECT_ID": "your-eas-project-id"
  }
}
```

3. Build:

```bash
cd apps/mobile
eas build --profile acme-production --platform all
```

Runtime branding (logo, colors after launch) still comes from `GET /tenants/:slug` so clubs can tweak without a rebuild for most visual tokens.
