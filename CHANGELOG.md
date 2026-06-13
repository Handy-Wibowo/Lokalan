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
