# Admin (`apps/admin`)

Vite + React Router club dashboard. Port **3000**.

## Structure

| Path | Role |
|------|------|
| `src/pages/` | Login, onboard, dashboard, resources, bookings, branding |
| `src/components/` | Auth provider + shell |
| `src/lib/api.ts` | Fetch + Zod parse against `@mts/types` |
| `src/lib/auth-storage.ts` | Cookie session (`mts_token`, `mts_tenant`) |

## Conventions

- Always send `Authorization` + `x-tenant-slug`.
- Parse every response with Zod schemas from `@mts/types`.
- Branding tokens from the tenant drive `--primary` CSS vars.
