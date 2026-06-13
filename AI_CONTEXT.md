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
- Browser tests: Playwright + Axe under `tests/e2e`, using isolated `prisma/test.db`, one worker, and Webpack dev mode for Windows path compatibility.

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
- Do not add production provider SDKs, API credentials, webhooks, real-money movement, or production integration plans.
- Do not hardcode port `3000`; redirects must remain relative or use the current browser origin.
- Preserve role-based access checks on protected pages and server actions.
- Update docs after meaningful code, schema, route, or feature changes.
- Add comments only for important business logic such as auth, order flow, verification, and commission calculation.

## Features That Must Not Break

- Demo logins for buyer, seller, and admin.
- Language switcher preserving the current page.
- Language switching preserving the active hostname, port, query, and authenticated session.
- Seller profile edits retaining the public slug and returning verification to `PENDING`.
- Seller/admin mock analytics excluding `REFUNDED` transactions from gross sales.
- Seller product CRUD and admin product verification.
- Buyer cart, mock checkout, order creation, status history, transaction, and commission records.
- Post-purchase review moderation, mock tracking, and mock refund handling.
- Clean installation through `npm ci`, `.env.example`, and `npm run db:reset`.
- `npm run verify` and `npm run test:e2e` presentation-readiness checks.
