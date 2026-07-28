# Mobile (`apps/mobile`)

Expo Router member app. White-label via EAS env (`TENANT_*`) + runtime tenant branding from the API.

## Structure

| Path | Role |
|------|------|
| `app/` | Screens (auth + tabs) |
| `src/lib/api.ts` | HTTP + Zod parse |
| `src/providers/` | Auth + React Query |
| `app.config.ts` | Per-build tenant branding |
| `eas.json` | `demo-preview` / `demo-production` profiles |

## Data flow

1. Build bakes `TENANT_SLUG` / colors into `app.config.ts`
2. Runtime loads tenant branding via `GET /tenants/:slug`
3. Every API call sends `x-tenant-slug` + Bearer JWT
4. Responses validated with `@mts/types`

## Local device testing

```bash
EXPO_PUBLIC_API_URL=http://192.168.x.x:3001 pnpm --filter mobile dev
```
