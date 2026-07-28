# Multi-Tenant Turbo Starter

[![CI](https://github.com/mstfbysl/multi-tenant-turbo-starter/actions/workflows/ci.yml/badge.svg)](https://github.com/mstfbysl/multi-tenant-turbo-starter/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![pnpm](https://img.shields.io/badge/pnpm-9-F69220?logo=pnpm&logoColor=white)](https://pnpm.io/)
[![Turborepo](https://img.shields.io/badge/Turborepo-monorepo-EF4444?logo=turborepo&logoColor=white)](https://turbo.build/)
[![NestJS](https://img.shields.io/badge/NestJS-API-E0234E?logo=nestjs&logoColor=white)](https://nestjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-Postgres-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Expo](https://img.shields.io/badge/Expo-React%20Native-000020?logo=expo&logoColor=white)](https://expo.dev/)
[![Vite](https://img.shields.io/badge/Vite-Admin-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Zod](https://img.shields.io/badge/Zod-contracts-3E67B1)](https://zod.dev/)

**White-label multi-tenant SaaS starter** — one Turborepo codebase that powers N clubs (or any tenant) with a shared NestJS + Prisma API, Vite admin dashboard, and Expo mobile app.

Built as a public portfolio skeleton of a production white-label club platform. Customer branding, secrets, and domain-specific product logic are intentionally omitted.

> **Case study:** *one codebase → N store listings.* Tenant middleware (`x-tenant-slug`), JWT + RBAC, per-tenant branding JSON, and EAS build profiles per club.

## Why this repo

| Problem | Approach in this starter |
|---------|--------------------------|
| Duplicate apps per customer | Single monorepo; tenants share code, differ by slug + branding |
| Drift between mobile / admin / API | `@mts/types` Zod schemas as the contract source of truth |
| Hard to onboard a new club | `POST /tenants/onboard` + admin `/onboard` UI |
| Separate store apps per brand | EAS env-driven `app.config.ts` (`demo-preview`, `demo-production`) |

## Tech stack

- **Monorepo:** pnpm workspaces + Turborepo
- **API:** NestJS 11 · Prisma 6 · PostgreSQL 16 · Passport JWT · bcrypt
- **Admin:** Vite 6 · React 19 · React Router 7
- **Mobile:** Expo SDK 54 · Expo Router · TanStack Query · SecureStore
- **Contracts:** Zod in `packages/types` (`@mts/types`)

## Features

- JWT auth (admin + member login / register)
- Multi-tenancy via `x-tenant-slug` + JWT tenant binding
- RBAC: `member` · `club_admin` · `super_admin`
- Club onboard flow (tenant + admin user in one shot)
- Per-tenant branding tokens (admin CSS vars + mobile theme)
- Generic **resources** + **bookings** (court / room / desk — domain-agnostic)
- Seed data: platform + demo club + sample resources
- EAS profiles per club
- CI: migrate → lint → typecheck → build

## Repo map

| Area | Path | Stack | Docs |
|------|------|-------|------|
| API | [`apps/api`](apps/api) | NestJS + Prisma + Postgres (`:3001`) | [README](apps/api/README.md) |
| Admin | [`apps/admin`](apps/admin) | Vite + React Router (`:3000`) | [README](apps/admin/README.md) |
| Mobile | [`apps/mobile`](apps/mobile) | Expo Router | [README](apps/mobile/README.md) · [EAS](EAS.md) |
| Shared types | [`packages/types`](packages/types) | Zod schemas + TypeScript types | — |
| Shared config | [`packages/typescript-config`](packages/typescript-config), [`packages/eslint-config`](packages/eslint-config) | TS / ESLint presets | — |

**Data flow:** Mobile / Admin → API → Postgres. Add new request/response shapes in `@mts/types` first.

## Prerequisites

- **Node.js** 20+ (`nvm use`)
- **pnpm** 9+ — `corepack enable && corepack prepare pnpm@9.15.9 --activate`
- **Docker Desktop** (recommended for Postgres) *or* a local PostgreSQL matching `apps/api/.env.example`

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

**Admin (seeded):** [http://localhost:3000/login](http://localhost:3000/login)

| Field | Value |
|-------|-------|
| Club slug | `demo` |
| Email | `club@example.com` |
| Password | `clubadmin123` |

**Mobile (seeded):** `member@example.com` / `member1234` (tenant `demo`)

**Onboard a new club:** [http://localhost:3000/onboard](http://localhost:3000/onboard)

## Architecture

```text
┌─────────────┐   Bearer + x-tenant-slug   ┌──────────────────┐
│ Expo mobile │ ─────────────────────────► │                  │
└─────────────┘                            │  NestJS API      │
┌─────────────┐   Bearer + x-tenant-slug   │  TenantMiddleware│
│ Vite admin  │ ─────────────────────────► │  Jwt + Roles     │
└─────────────┘                            └────────┬─────────┘
                                                    │
                                           ┌────────▼─────────┐
                                           │ Postgres / Prisma│
                                           └──────────────────┘
                      ▲
                      │  @mts/types (Zod)
         shared by all three apps
```

## Project structure

```text
multi-tenant-turbo-starter/
├── apps/
│   ├── api/       NestJS + Prisma (port 3001)
│   ├── admin/     Vite admin dashboard (port 3000)
│   └── mobile/    Expo Router member app
├── packages/
│   ├── types/             Shared Zod contracts (@mts/types)
│   ├── typescript-config/ Shared TS configs
│   └── eslint-config/     Shared ESLint configs
├── docker-compose.yml     Local Postgres 16
├── EAS.md                 Per-club mobile builds
└── turbo.json             Turborepo pipeline
```

## Common commands

```bash
pnpm dev          # API + admin + mobile
pnpm build
pnpm lint
pnpm typecheck
pnpm db:up
pnpm db:down
pnpm db:seed
```

## What's intentionally slim

Social login, SMS OTP, loyalty, events, and production deploy configs from a full product are left out so this stays a readable starter. The multi-tenant / white-label patterns above are the transferable core.

## Keywords

`multi-tenant` · `white-label` · `turborepo` · `nestjs` · `prisma` · `expo` · `react-native` · `vite` · `zod` · `saas-starter` · `monorepo` · `jwt` · `rbac` · `typescript`

## License

[MIT](LICENSE) © Mustafa Basaribaykal
