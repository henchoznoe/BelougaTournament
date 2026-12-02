# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

BelougaTournament is a tournament management platform built as a single Next.js 16 app (App Router, React 19, TypeScript strict mode). PostgreSQL via Prisma 7, Better Auth with Discord OAuth, Stripe payments, Vercel Blob storage.

UI text is French. Code, comments, and identifiers are English.

## Commands

```bash
pnpm dev                    # Start dev server
pnpm build                  # prisma generate -> migrate deploy (Vercel only) -> next build
pnpm test                   # Vitest once
pnpm test:coverage          # Vitest with coverage (CI uses this)
pnpm vitest run tests/path/to/file.test.ts  # Single test file
pnpm vitest run -t "name"   # Tests matching pattern
pnpm exec tsc --noEmit      # Type-check
pnpm exec biome check .     # Lint/format check (matches CI)
pnpm check                  # Biome check --write
pnpm check:all              # Biome + knip (dead code)
pnpm check:com              # Biome + knip + vitest + tsc + next build (full local verification)
pnpm generate               # Generate Prisma client
pnpm migrate                # Local prisma migrate dev (schema changes)
pnpm db:deploy              # generate + migrate deploy + seed (no next build)
pnpm db:reset               # Reset database with --force
pnpm db:studio              # Prisma Studio
pnpm docker:up              # Start PostgreSQL 18-alpine on localhost:5432
pnpm docker:down            # Stop PostgreSQL container
pnpm stripe:listen          # Stripe webhook forwarding to localhost:3000/api/webhook
```

### CI Pipeline

CI order: `prisma generate` -> `tsc --noEmit` -> `biome check .` -> `knip` -> `test:coverage` -> Codecov upload. The `release.yml` workflow reuses `ci.yml` via `workflow_call` to avoid duplication. Node version is pinned in `.node-version`. Pre-commit hook only runs `biome check --write` on staged `*.{ts,tsx,css}` — does not type-check or test.

Additional CI workflows:
- `dependency-review.yml` — blocks PRs introducing high-severity vulnerable dependencies.
- `pr-title.yml` — enforces Conventional Commits format on PR titles (required for semantic-release).

## Architecture

### Boundaries

- `app/` — Routes and page orchestration. Route groups: `(public)/`, `admin/`, `api/`
- `components/` — UI split by domain: `public/`, `admin/`, `ui/` (shadcn primitives), `providers/`
- `lib/actions/` — Server Actions for mutations via `authenticatedAction()` wrapper
- `lib/services/` — Read-side data access (server-only, uncached: `await connection()` + `React.cache()`)
- `lib/core/` — Auth, env, logger, Prisma client, Stripe client
- `lib/validations/` — Zod v4 schemas
- `lib/config/constants/` — Named constants (new constants go here, not the barrel at `lib/config/constants`)
- `lib/utils/` — Helpers (formatting, cn, stripe-refund, etc.)
- `prisma/` — Schema, migrations, seed, generated client at `prisma/generated/prisma`
- `tests/` — Top-level Vitest suites mirroring source structure (not colocated)
- `proxy.ts` — Edge middleware for admin route protection

### Data Access Pattern

**Reads:** `lib/services/*` — server-only, never cached across requests. Each exported reader starts with `await connection()` and is wrapped in `cache()` from `react` (per-request dedupe only), with `try/catch` + `logger.error()`.

**Writes:** `lib/actions/*` — use `authenticatedAction()` from `lib/actions/safe-action.ts` which centralizes auth, role checks, Zod validation, logging, and Prisma error mapping. After a successful handler it calls `refresh()` (`next/cache`) so the caller's route re-renders; there are no cache tags to invalidate. Opt out with `refreshOnSuccess: false` only when the caller refreshes itself.

### Auth & Admin Protection

- Three-tier role hierarchy: `USER < ADMIN < SUPER_ADMIN`. Role helpers in `lib/utils/role.ts`: `isSuperAdmin()`, `hasAdminAccess()`, `isAdmin()` (delegates to `hasAdminAccess`).
- `authenticatedAction()` uses `satisfiesRole()` — `SUPER_ADMIN` automatically satisfies `Role.ADMIN` requirements.
- Session reads: `getSession()` from `lib/services/auth.ts`. Pass session-derived data as props instead of re-reading in client components.
- Admin protection is dual-layer: `proxy.ts` (edge) + `AdminGuard` component (app layer). Both allow `ADMIN` and `SUPER_ADMIN`.
- `proxy.ts` cannot import `lib/core/env.ts` (Node.js only). Direct `process.env` access is the justified exception there.
- Super-admin-only actions (role management, user deletion) check `isSuperAdmin(session.user.role)` inside the handler.

### Caching

Rule: **no server data cache.** Every page load or navigation reads the database, so data is always current on reload for every user. `'use cache'` (in-memory per serverless instance) and client stale times caused stale teams/registrations across users, so it was removed.

- `next.config.ts` enables `cacheComponents` only to prerender the data-free shell. Data reads must sit under a route `loading.tsx` or `<Suspense>`; `next build` fails otherwise.
- Never add `'use cache'`, `cacheTag()`, `unstable_cache`, `updateTag()` or `revalidateTag()`. `tests/architecture/no-data-cache.test.ts` enforces this; the only allowed cache is `app/sitemap.ts` (crawler-facing, `cacheLife('hours')`).
- Route handlers and the Stripe webhook need no invalidation: the next request reads fresh data.
- Client: `RouteFreshnessBoundary` only refreshes on history restoration (back/forward, bfcache) and after the `/profile` pending-registration cleanup. Do not add `router.refresh()` after Server Actions; keep it only after `fetch()` to route handlers.
- Better Auth `cookieCache` is disabled so role, ban and profile changes apply on the next request.

### Payments

Paid registrations: create pending -> redirect to Stripe Checkout -> webhook confirms/expires/fails -> cache invalidation. Money stored in centimes — use `lib/utils/formatting.ts` helpers and `CENTIMES_PER_UNIT`, never raw `/ 100` or `* 100`. Refunds are DB-first, then reconciled with Stripe via `lib/utils/stripe-refund.ts`.

## Repo Conventions

- Every `.ts`/`.tsx` file starts with the repository header block (File, Description, Author, License, Copyright).
- Prisma client generated to `prisma/generated/prisma`. Import enums from `@/prisma/generated/prisma/enums` — never hardcode enum strings.
- Runtime env access through `lib/core/env.ts` (exceptions: `proxy.ts`, Prisma config/seed).
- Prisma CLI reads `.env.local` via `prisma.config.ts`.
- Biome for lint/format (not ESLint/Prettier). `noExplicitAny: error`.
- `cn()` from `@/lib/utils/cn`, not `@/lib/utils`.
- Numeric form inputs: `z.number()` + React Hook Form `{ valueAsNumber: true }`. No `z.coerce.number()` in repo.
- Validation bounds shared in `lib/config/constants/validation.ts`.
- Behavior changes must ship with tests.
- Use `/* v8 ignore next */` to exclude branches that are unreachable in practice (e.g. defensive fallbacks after Zod validation) from coverage reports.

## Gotchas

- `ADMIN_EMAILS` seeds admin users at build time (`prisma/seed-admin.ts`). `SUPER_ADMIN_EMAILS` seeds super admin users the same way. Both are seed-time only — the `SUPER_ADMIN` role is stored in the database, not checked at runtime via env var.
- `pnpm db:deploy` runs seed logic. `pnpm build` applies migrations on Vercel Preview/Production and reads the database to prerender `app/sitemap.ts`. Double-check which `.env.local` DB you're pointing at before running.
- Do NOT run `prisma migrate dev` against remote environments. Use `pnpm migrate` locally, commit the migration, then `pnpm db:deploy` for deploy.
