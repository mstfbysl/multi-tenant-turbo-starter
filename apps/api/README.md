# API (`apps/api`)

NestJS + Prisma multi-tenant backend. Port **3001**.

## Conventions

- Every tenant-scoped request needs `x-tenant-slug` (or a tenant subdomain).
- JWT payload is Zod-validated (`JwtPayloadSchema` from `@mts/types`).
- Global `JwtAuthGuard` + `RolesGuard`. Use `@Public()` for optional/no auth.
- Request/response contracts live in `@mts/types` — add schemas there first.
- Validate bodies with `ZodValidationPipe`.

## Module map

| Path | Role |
|------|------|
| `auth/` | Admin + member login/register, JWT |
| `tenant/` | Middleware resolves club from header/host |
| `tenants/` | Onboard club, branding, slug lookup |
| `resources/` | Generic bookable units (courts, rooms, …) |
| `bookings/` | Create / list / cancel bookings |
| `health/` | Public `GET /health` |

## Key routes

| Method | Path | Auth | Notes |
|--------|------|------|-------|
| GET | `/health` | public | Smoke test |
| POST | `/tenants/onboard` | public | Spin up club + admin |
| GET | `/tenants/:slug` | public | Tenant + branding |
| PATCH | `/tenants/branding` | club_admin+ | Needs tenant header |
| POST | `/auth/admin/login` | public | Admin dashboard |
| POST | `/auth/login` | public | Member login |
| POST | `/auth/register` | public | Member signup |
| GET | `/auth/me` | JWT | Current user |
| GET/POST | `/resources` | public list / admin write | |
| GET/POST | `/bookings` | JWT | `?scope=mine\|tenant` |
