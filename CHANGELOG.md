# Changelog

## 2026-06-13

### Changed

- Reframed Lokalan as a local-first academic prototype for the Pengembangan Startup Digital course.
- Replaced production integration plans with permanent mock/local service boundaries.
- Added beginner collaboration and installation documentation.
- Added Node/npm version requirements and a tracked safe `.env.example`.
- Added buyer review submission, admin review moderation, and approved-only public reviews.
- Added constrained seller order transitions and mock tracking numbers.
- Added buyer complaint/refund requests and admin mock refund decisions.
- Added seeded post-purchase scenarios and a repeatable presentation guide.
- Added Playwright and Axe coverage for locale, auth roles, mock checkout, seller tracking, review moderation, refund resolution, accessibility, and responsive layouts.
- Added isolated `prisma/test.db` setup with automatic `3010`/`3001` E2E port selection.
- Added bilingual loading, error, not-found, and pending-submit states.
- Improved keyboard focus, skip navigation, document language updates, mobile role navigation, and Next.js image handling.
- Added a combined `npm run verify` command and clean-clone verification workflow.
- Added bilingual seller profile editing with automatic admin reverification.
- Added seller/admin analytics for paid mock sales, commissions, net revenue, refunds, trends, and order statuses.
- Added 7-day, 30-day, all-time, and order-status URL filters that survive language switching.
- Distributed seeded orders across reporting periods and added a resolved historical mock refund.
- Fixed protected-page language switching to preserve the active hostname, port, query, and Auth.js session.
- Isolated the E2E Webpack development cache from prior Turbopack development runs.

## 2026-06-12

### Fixed

- Made development and production launchers prefer port `3010` with automatic fallback to `3001`.
- Removed the stale port `3000` Auth.js URL and made logout return to the active Lokalan origin.

## 2026-06-09

### Changed

- Renamed the marketplace brand to Lokalan across the UI, metadata, invoice, package name, and documentation.

## 2026-06-05

### Added

- Scaffolded Next.js TypeScript marketplace MVP.
- Added bilingual `/id` and `/en` routing with quick switcher.
- Added Prisma SQLite schema, SQL bootstrap, and seed data.
- Added buyer, seller, and admin demo accounts.
- Added marketplace homepage, catalog, product detail, artisan profile, auth, cart, mock checkout, orders, invoice, seller tools, and admin tools.
- Added documentation system and generated demo visual assets.

### Changed

- Pinned Prisma to `6.19.3` for standard SQLite workflow.
- Mapped database setup to SQL bootstrap because local `prisma db push` hit a schema-engine issue.

### Fixed

- Fixed Next 16 async route parameter usage.
- Fixed language persistence by moving cookie updates to `/api/locale`.

### Notes

- Payment and shipping are mock integrations.
- Review submission and mock refund handling remain planned academic-demo features.
- Real payment, logistics, cloud, messaging, and other production providers are out of academic scope.
