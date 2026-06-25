# AI Context

## Project Goal

Build and maintain a bilingual academic marketplace prototype for the Pengembangan Startup Digital course. The app demonstrates buyer, seller, and admin workflows while emphasizing authenticity, verification, origin region, artisan identity, and cultural product stories.

## Current Architecture

- Next.js App Router under `src/app/[locale]`.
- Locales: `id` default and `en` secondary.
- UI dictionaries: `src/messages/id.json` and `src/messages/en.json`.
- Data: Prisma + SQLite with schema in `prisma/schema.prisma`.
- Database bootstrap: `prisma/init.sql`, `npm run db:reset`.
- Auth: `next-auth` credentials, JWT sessions, role stored on session.
- Mutations: server actions under `src/features`.
- Runtime ports: `npm run dev` and `npm start` prefer `3010`, then fall back to `3001`; the launcher sets `NEXTAUTH_URL` to the selected origin.
- Browser tests: Playwright + Axe under `tests/e2e`, using isolated `prisma/test.db`, one worker, Webpack dev mode, and automatic local Edge detection on Windows.
- Public content: three seeded bilingual cultural articles; draft articles are excluded from public lists/details.
- SEO: localized metadata is built through `src/lib/metadata.ts` and resolves local assets against the active `NEXTAUTH_URL`.
- Notifications: read-only role-specific items are calculated from existing transactional and verification data without a notification table or external provider.
- Design system: `PRODUCT.md` defines product intent and `DESIGN.md` defines the hybrid Modern Nusantara rules adapted from Google Stitch. Public pages use Libre Caslon Text plus image-led editorial composition; functional UI uses Plus Jakarta Sans.
- Theme: explicit Light/Dark selection is applied through `data-theme` on `<html>`. The first visit defaults to Light and the `lokalan-theme` cookie persists the choice for one year without a load-time flash.
- Currency: every database value and business calculation remains integer IDR. Public and role pages display IDR for `/id` and USD for `/en` using the fixed academic rate `IDR_PER_USD = 17_500`.
- Shipping: checkout explicitly supports domestic Indonesia and international destinations with separate structured address fields, allowlisted mock couriers, fixed IDR fees, and compatible mock payment methods.
- Product uploads: sellers choose one JPEG, PNG, or WebP photo up to 4 MB. Files are validated and stored locally under `public/uploads/products`; no cloud provider or external image URL is used.
- Navigation: public pages use a compact responsive header; seller and admin pages use `RoleShell` with a desktop sidebar and mobile disclosure menu.

## User Roles

- `BUYER`: cart, checkout, orders, invoices, reviews, mock refund requests.
- `SELLER`: editable public profile, filtered mock analytics, products, orders, tracking, reviews, reports.
- `ADMIN`: marketplace analytics, verification, review moderation, mock refunds, categories, commissions, reports.

## Important Rules For AI Assistants

- Read `README.md`, `AI_CONTEXT.md`, `docs/FEATURE_MAP.md`, and `docs/DATABASE_SCHEMA.md` first.
- Keep `/id` and `/en` routes working together.
- Do not mark docs features as Done unless the feature exists.
- Treat localhost with reproducible seed data as the primary delivery target.
- Payment, shipping, refunds, notifications, uploads, chat, and other external-service flows are permanently mock or local for this academic project.
- Keep seller product uploads local, validate file content on the server, and keep generated upload files out of Git.
- Do not add production provider SDKs, API credentials, webhooks, real-money movement, or production integration plans.
- Do not hardcode port `3000`; redirects must remain relative or use the current browser origin.
- Preserve role-based access checks on protected pages and server actions.
- Preserve semantic design tokens, visible keyboard focus, reduced-motion behavior, responsive role navigation, and light/dark contrast.
- Preserve the explicit theme cookie and server-rendered `data-theme`; do not return to system-only theme behavior.
- Keep all monetary storage, validation, commission, discount, transaction, and refund calculations in IDR even when English pages display USD.
- Never trust checkout fees or option compatibility from the browser; use the server-side shipping/payment allowlists.
- Update docs after meaningful code, schema, route, or feature changes.
- Add comments only for important business logic such as auth, order flow, verification, and commission calculation.

## Features That Must Not Break

- Demo logins for buyer, seller, and admin.
- Language switcher preserving the current page.
- Language switching preserving the active hostname, port, query, and authenticated session.
- Published-only article access and article slug preservation during language switching.
- Localized public metadata and local-only image URLs.
- Notification role isolation for buyer, seller, and admin.
- Public mobile navigation and seller/admin desktop-sidebar plus mobile-menu navigation.
- Persisted Light/Dark themes, keyboard focus, reduced motion, and responsive layouts at the presentation viewports.
- Locale-aware IDR/USD display using the fixed demonstration rate without changing stored transaction values.
- Domestic/international mock checkout with structured destinations, compatible couriers/payments, and server-controlled fees.
- Seller profile edits retaining the public slug and returning verification to `PENDING`.
- Seller/admin mock analytics excluding `REFUNDED` transactions from gross sales.
- Seller product CRUD and admin product verification.
- Seller product forms retain text after validation errors and store a real local product photo.
- Buyer cart, mock checkout, order creation, status history, transaction, and commission records.
- Post-purchase review moderation, mock tracking, and mock refund handling.
- Clean installation through `npm ci`, `.env.example`, and `npm run db:reset`.
- `npm run verify` and `npm run test:e2e` presentation-readiness checks.
