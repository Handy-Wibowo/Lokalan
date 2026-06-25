# Changelog

## 2026-06-24

### Changed

- Replaced the seller product image URL field with a validated JPEG/PNG/WebP file picker, local preview, and local storage under `public/uploads/products`.
- Added bilingual field-level seller product errors, pending state, and text-value preservation without exposing Zod failures through the route error boundary.
- Added checkout field feedback, transactional stock checks, rollback behavior, and localized database failure handling.
- Stabilized credentials login with a single same-origin locale redirect so immediate post-login navigation is not overwritten by a refresh race.
- Replaced the homepage academic-simulation trust item with domestic/international delivery messaging.
- Added E2E coverage for invalid/oversized product photos, local photo persistence, edit retention, and out-of-stock checkout rollback.

## 2026-06-15

### Changed

- Added an explicit Light/Dark header selector, Light first-visit default, one-year `lokalan-theme` cookie, and server-rendered `data-theme`.
- Replaced system-only dark mode with accessible explicit theme tokens across public and role interfaces.
- Added locale-aware currency formatting: `/id` displays IDR and `/en` displays USD using the fixed demonstration rate `Rp17,500 = $1.00`.
- Kept all database values, checkout calculations, discounts, transactions, commissions, and refunds in integer IDR.
- Added domestic and international checkout modes with structured destination snapshots, compatible mock carriers/payments, and live totals.
- Added server-side option allowlists and fixed fee lookup so browser-posted shipping amounts cannot control order totals.
- Added complete shipping scope, country, region, postal code, address, carrier, and payment details to buyer, seller, admin, and invoice views.
- Added a seeded international order and expanded the passing E2E suite from 12 to 16 scenarios.

## 2026-06-14

### Changed

- Adapted the Google Stitch redesign as a hybrid visual evolution while preserving Lokalan's real routes, data, IDR prices, role access, and mock business flows.
- Added a geometric loom logo, Libre Caslon Text editorial typography, forest and terracotta brand tokens, and a bilingual structured footer.
- Rebuilt the homepage around a cinematic hero, category collage, artisan stories, image-first products, and a cultural manifesto.
- Reworked catalog filtering, product cards, product detail, artisan profiles, articles, auth pages, and role dashboards to share the updated visual language.
- Added purposeful hero, image, hover, press, and navigation motion with reduced-motion support.
- Added `PRODUCT.md` and `DESIGN.md` as the product and Modern Nusantara visual-system references.
- Replaced the previous visual foundation with semantic light/dark tokens and Plus Jakarta Sans.
- Refined the Lokalan wordmark, public header, mobile menu, notification count, language switcher, and shared UI controls.
- Reworked the homepage, catalog, product, artisan, category, article, cart, checkout, and order experiences with responsive editorial hierarchy.
- Added task-focused seller/admin shells with desktop sidebars and mobile role navigation.
- Standardized forms, buttons, badges, stats, loading, error, not-found, empty, and pending states.
- Added reduced-motion handling, stronger focus visibility, responsive filter disclosure, and light/dark accessibility coverage.
- Disabled streaming metadata so localized SEO tags remain visible to HTML-only crawlers and Lighthouse.
- Stabilized the Playwright launcher by running each E2E specification with a fresh test database and Next.js server.
- Verified typecheck, lint, production build, 12 E2E scenarios, Axe, and presentation viewport coverage.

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
- Added three bilingual cultural articles with published-only list/detail access and hidden draft content.
- Added local generated imagery for the homepage hero, selected batik/artisan content, and article pages.
- Added bilingual metadata and local Open Graph images for homepage, catalog, product, category, artisan, and article routes.
- Added read-only buyer, seller, and admin notifications calculated from existing orders, reviews, refunds, products, and verification states.
- Added a notification bell with role-specific active counts and no persistent read state.
- Added automatic local Microsoft Edge detection to the Playwright runner and argument forwarding for targeted suites.
- Extended E2E, Axe, and responsive coverage to article, metadata, and notification flows; 12 tests pass.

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
