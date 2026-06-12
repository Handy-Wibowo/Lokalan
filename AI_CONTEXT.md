# AI Context

## Project Goal

Build and maintain a bilingual MVP marketplace for Indonesian local handicrafts. The app should make products easy to buy while emphasizing authenticity, verification, origin region, artisan identity, and cultural product stories.

## Current Architecture

- Next.js App Router under `src/app/[locale]`.
- Locales: `id` default and `en` secondary.
- UI dictionaries: `src/messages/id.json` and `src/messages/en.json`.
- Data: Prisma + SQLite with schema in `prisma/schema.prisma`.
- Database bootstrap: `prisma/init.sql`, `npm run db:reset`.
- Auth: `next-auth` credentials, JWT sessions, role stored on session.
- Mutations: server actions under `src/features`.
- Runtime ports: `npm run dev` and `npm start` prefer `3010`, then fall back to `3001`; the launcher sets `NEXTAUTH_URL` to the selected origin.

## User Roles

- `BUYER`: cart, checkout, orders, invoices.
- `SELLER`: own dashboard, products, orders, reviews, reports.
- `ADMIN`: marketplace management, verification, categories, commissions, reports.

## Important Rules For AI Assistants

- Read `README.md`, `AI_CONTEXT.md`, `docs/FEATURE_MAP.md`, and `docs/DATABASE_SCHEMA.md` first.
- Keep `/id` and `/en` routes working together.
- Do not mark docs features as Done unless the feature exists.
- Payment and shipping are mock integrations for now.
- Do not hardcode port `3000`; redirects must remain relative or use the current browser origin.
- Preserve role-based access checks on protected pages and server actions.
- Update docs after meaningful code, schema, route, or feature changes.
- Add comments only for important business logic such as auth, order flow, verification, and commission calculation.

## Features That Must Not Break

- Demo logins for buyer, seller, and admin.
- Language switcher preserving the current page.
- Seller product CRUD and admin product verification.
- Buyer cart, mock checkout, order creation, status history, transaction, and commission records.
