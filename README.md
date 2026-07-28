# Multi-Tenant Turbo Starter

Public portfolio skeleton for a **white-label club platform**: one codebase, N clubs.

Turborepo monorepo — Expo mobile, Vite admin, NestJS + Prisma + Postgres API, shared Zod types as the contract source of truth.

> This is a cleaned, generic skeleton inspired by a production multi-tenant club platform. Customer branding, secrets, and domain-specific product logic are intentionally omitted.

## Case study angle

**One codebase → N white-label apps.** Each club gets:

- its own tenant row (`slug`, branding JSON, feature flags)
- memberships with RBAC (`member` / `club_admin` / `super_admin`)
- an EAS build profile that bakes name, bundle id, scheme, and colors into the mobile binary
- runtime theming from `GET /tenants/:slug`

## Repo map

| Area | Path | Stack | Docs |
|------|------|-------|------|
| API | `apps/api` | NestJS + Prisma + Postgres (port 3001) | [README](apps/api/README.md) |
| Admin | `apps/admin` | Vite + React Router (port 3000) | [README](apps/admin/README.md) |
| Mobile | `apps/mobile` | Expo Router | [README](apps/mobile/README.md) · [EAS](EAS.md) |
| Shared types | `packages/types` | Zod schemas + TS types | — |
| Shared config | `packages/typescript-config`, `packages/eslint-config` | TS / ESLint presets | — |

Data flow: **Mobile/Admin → API → Postgres**. Contracts live in `@mts/types` — add schemas there first.

## Prerequisites

- **Node.js** 20+ (`nvm use`)
- **pnpm** 9+ (`corepack enable && corepack prepare pnpm@9.15.9 --activate`)
- **Docker Desktop** (local Postgres)

## Quick start (~15 minutes)

### 1. Install

```bash
pnpm install
```

### 2. Env files

```bash
cp apps/api/.env.example apps/api/.env
cp apps/admin/.env.example apps/admin/.env.local
cp apps/mobile/.env.example apps/mobile/.env
```

### 3. Postgres

```bash
pnpm db:up
docker compose ps
```

### 4. Migrate + seed

```bash
pnpm --filter api exec prisma migrate dev --name init
pnpm db:seed
```

### 5. Run everything

```bash
pnpm dev
```

| App | URL |
|-----|-----|
| API | http://localhost:3001 |
| Admin | http://localhost:3000 |
| Mobile | Expo dev tools |

## Smoke test

```bash
curl http://localhost:3001/health
# → {"status":"ok","service":"mts-api","timestamp":"..."}

curl http://localhost:3001/tenants/demo
# → demo club + branding
```

**Admin login (seeded):** open http://localhost:3000/login

| Field | Value |
|-------|-------|
| Club slug | `demo` |
| Email | `club@example.com` |
| Password | `clubadmin123` |

**Mobile login (seeded):** `member@example.com` / `member1234` (tenant `demo`)

**Onboard a new club:** http://localhost:3000/onboard

## Architecture

```
┌─────────────┐   Bearer + x-tenant-slug   ┌──────────────────┐
│ Expo mobile │ ─────────────────────────► │                  │
└─────────────┘                            │  NestJS API      │
┌─────────────┐   Bearer + x-tenant-slug   │  TenantMiddleware│
│ Vite admin  │ ─────────────────────────► │  Jwt + Roles     │
└─────────────┘                            └────────┬─────────┘
                                                    │
                                           ┌────────▼─────────┐
                                           │ Postgres/Prisma  │
                                           └──────────────────┘
                      ▲
                      │  @mts/types (Zod)
         shared by all three apps
```

## What's included

- JWT auth (admin + member login/register)
- Multi-tenancy via `x-tenant-slug` + JWT tenant binding
- Club onboard flow
- Per-tenant branding
- Generic resources + bookings (domain-agnostic “court/room/desk”)
- Seed data for platform + demo club
- EAS profiles per club (`demo-preview`, `demo-production`)
- CI: migrate → lint → typecheck → build

## What's intentionally slim

Social login, SMS OTP, loyalty, events, and production deploy configs from the full product are left out so this stays a readable portfolio starter. The patterns above are the transferable core.

## Common commands

```bash
pnpm dev
pnpm build
pnpm lint
pnpm typecheck
pnpm db:up
pnpm db:down
pnpm db:seed
```

## License

MIT
