# Shelfwise

## What this is

A book catalog search/filter app built as a code sample: a NestJS API backed
by SQLite-via-Prisma (schema written Postgres-shaped, swappable in one line),
and a Next.js 14 App Router frontend with TanStack Query and Zustand. 150
seeded books, full-text-ish search, multi-select genre filtering, rating
range, sort, and pagination, plus two features chosen specifically to
demonstrate patterns senior reviewers look for: a cross-cutting "comparison
tray" (global state) and an optimistic "add to favorites" toggle (mutation
rollback). It's sized to be read in one sitting, not to be a finished product.

## Quick start

```bash
pnpm install
pnpm dev
```

That's it — no external database, no `.env` setup required (a dev `.env` is
committed on purpose; there are no real secrets in it). `pnpm dev` runs
`prisma migrate deploy` against a local SQLite file and starts both apps:

- API: http://localhost:3001 (Swagger docs at `/docs`)
- Web: http://localhost:3000

The database seeds automatically on first `pnpm dev` if empty. To reseed
manually: `pnpm seed`. To run all tests: `pnpm test`.

## What to look at

**Frontend**
- [`apps/web/src/hooks/useBookFilters.ts`](apps/web/src/hooks/useBookFilters.ts) — URL-synced filter state: parse/serialize are pure functions kept separate from the hook so they're unit-testable without mocking `next/navigation`.
- [`apps/web/src/components/BookFilterPanel.tsx`](apps/web/src/components/BookFilterPanel.tsx) — the "genuinely complex" component: five interdependent fields on one reducer, debounced search input, immediate updates for everything else.
- [`apps/web/src/hooks/useDebouncedValue.ts`](apps/web/src/hooks/useDebouncedValue.ts) — the debounce hook the search box is built on, hand-written rather than pulled from a library.
- [`apps/web/src/store/comparisonTray.ts`](apps/web/src/store/comparisonTray.ts) — Zustand store; the one piece of state that's actually cross-cutting enough to justify going global.
- [`apps/web/src/hooks/useFavoriteMutation.ts`](apps/web/src/hooks/useFavoriteMutation.ts) — optimistic mutation with rollback, written against the React Query cache directly (not local state) so every card showing that book stays in sync.
- [`apps/web/src/hooks/useBooks.ts`](apps/web/src/hooks/useBooks.ts) — thin query wrapper; `placeholderData` keeps pagination from flashing a skeleton on every click.
- [`apps/web/src/lib/api-client.ts`](apps/web/src/lib/api-client.ts) — typed fetch wrapper, one error shape (`ApiError`) for the UI to branch on.

**Backend**
- [`apps/api/src/books/books.service.ts`](apps/api/src/books/books.service.ts) — pagination math (clamping, empty-result short-circuit) and filter/sort assembly, with zero ORM knowledge.
- [`apps/api/src/books/books.repository.ts`](apps/api/src/books/books.repository.ts) — the Prisma boundary; every method maps to ~one query and returns plain domain objects, which is what lets the service tests mock it with arrays and numbers instead of Prisma types.
- [`apps/api/src/books/dto/search-books.dto.ts`](apps/api/src/books/dto/search-books.dto.ts) — `class-validator` decorators on every filter param, including a comma-separated-string-to-array transform for `genres`.
- [`apps/api/src/common/filters/http-exception.filter.ts`](apps/api/src/common/filters/http-exception.filter.ts) — global exception filter normalizing every error (validation, not-found, unhandled) to one JSON shape.
- [`apps/api/src/auth/jwt-auth.guard.ts`](apps/api/src/auth/jwt-auth.guard.ts) + [`auth.module.ts`](apps/api/src/auth/auth.module.ts) — the guard/strategy pattern on a single protected route (`POST /books`), intentionally not a full auth system.

**Tests**
- [`apps/api/src/books/books.service.spec.ts`](apps/api/src/books/books.service.spec.ts) — pagination clamping, filter passthrough, empty-result and oversized-limit edge cases, all against a mocked repository.
- [`apps/api/src/books/books.controller.spec.ts`](apps/api/src/books/books.controller.spec.ts) — DTO validation actually rejecting bad input over HTTP (supertest against a real Nest app instance).
- [`apps/web/src/hooks/useBookFilters.test.ts`](apps/web/src/hooks/useBookFilters.test.ts) — parse/serialize round-tripping, invalid-value fallback, page-reset-on-filter-change behavior.
- [`apps/web/src/components/BookFilterPanel.test.tsx`](apps/web/src/components/BookFilterPanel.test.tsx) — debounce timing on the search box, immediate genre-toggle callback, min/max rating coupling.
- [`apps/web/src/hooks/useFavoriteMutation.test.tsx`](apps/web/src/hooks/useFavoriteMutation.test.tsx) — cache flips before the mocked request resolves, then reverts on a rejected request.

## Design decisions

- **Zustand for the comparison tray, nothing else.** It's the one piece of
  state genuinely needed by unrelated components at once (any book card,
  plus a drawer mounted at the page root) — everything else is local or
  URL state. Context+`useReducer` was the alternative considered; Zustand
  won because selector-based subscriptions mean a card re-renders only when
  its own selection status changes, not on every tray update.
- **Filters live in the URL, not component state.** `useBookFilters` treats
  `useSearchParams` as the source of truth. It costs a parse/serialize step,
  but search UIs are inherently linkable state — refresh, back-button, and
  sharing a filtered view all fall out for free.
- **Optimistic updates write the React Query cache, not local state.** The
  favorite star has to look right in the grid, the modal, and (eventually)
  a favorites list simultaneously; mutating the cache directly means there's
  one place to roll back, not one per component.
- **Pagination stays server-driven.** `page`/`limit`/`total` come from the
  API; the client never slices an in-memory array. `placeholderData` (React
  Query's successor to `keepPreviousData`) keeps the previous page visible
  while the next one loads, so pagination doesn't flash a skeleton.
- **The repository layer is deliberately thin.** One method per query
  shape, no generic base repository or query-builder abstraction — a
  15-line entity doesn't need "clean architecture." Its actual job is
  narrower: keep Prisma types out of `BooksService` so its unit tests mock
  plain data instead of an ORM client.
- **SQLite instead of Postgres, on purpose.** The schema is written
  Postgres-shaped (comments call out where a real deployment would diverge)
  but runs on SQLite so `pnpm install && pnpm dev` needs nothing else
  installed. A reviewer's first five minutes matter more here than schema
  fidelity.

## What I'd do with more time

- Add Playwright e2e coverage for the full filter → paginate → favorite
  flow — the current tests are thorough at the unit/component level but
  stop short of a real browser run in CI.
- Real auth: hashed credentials, a users table, refresh tokens. The current
  JWT stub exists only to demonstrate the guard/strategy wiring, as scoped.
- Server-render the initial book list (fetch on the server, hydrate React
  Query from it) for a faster first paint instead of the current
  client-only fetch.
- Extract a small `packages/shared-types` workspace so `Book`/`BookFilters`
  aren't hand-duplicated between `apps/api` and `apps/web`.
