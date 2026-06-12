# Lokalan

Lokalan is a bilingual MVP marketplace for Indonesian local handicrafts. It connects local artisans/UMKM with domestic and international buyers while highlighting product authenticity, origin region, cultural stories, and verification badges.

Default locale is Indonesian at `/id`; English is available at `/en` through the quick `ID / EN` switcher.

## Startup Concept

The platform focuses on authentic Indonesian handicrafts such as batik, woven bags, wood carvings, ceramics, handmade accessories, and local souvenirs. The MVP keeps payment and shipping integrations as mock flows while preserving a structure that can later connect to real payment gateways and logistics APIs.

## Main MVP Features

- Public homepage, product catalog, product filters, product detail, artisan profile, category pages, articles placeholder, privacy, and terms.
- Buyer registration/login, cart, mock checkout, mock payment, order history, order tracking, and invoice page.
- Seller registration/login, seller dashboard, profile page, product CRUD with bilingual public fields, incoming orders, status updates, reviews, and simple report.
- Admin login, dashboard, user/seller/product/category/order/review/commission/report pages, seller verification, product verification, and badge assignment.
- Role-based access control with password hashing.

## User Roles

- Buyer: browse, cart, checkout, order history, invoice.
- Seller/Artisan/UMKM: manage own products and orders.
- Admin: manage marketplace verification, categories, users, orders, commissions, and reports.

## Tech Stack

- Next.js 16 App Router, React 19, TypeScript
- Tailwind CSS 4
- Prisma 6.19 with SQLite
- Auth.js via `next-auth` credentials provider
- bcryptjs, Zod, lucide-react

## Installation

```bash
npm install
```

Create `.env` from `.env.example` if needed. A local `.env` is already present for this workspace.

## Run Locally

```bash
npm run db:reset
npm run dev
```

The launcher uses `http://127.0.0.1:3010` by default. If port `3010` is unavailable, it automatically falls back to `http://127.0.0.1:3001`. `/` redirects to `/id`.

All internal links use relative routes, and logout returns to the active origin so authentication redirects stay on the selected Lokalan port.

## Seed Demo Data

```bash
npm run db:reset
```

This regenerates Prisma Client, applies `prisma/init.sql`, and seeds demo data.

Demo accounts:

- `buyer@example.com`
- `seller@example.com`
- `admin@example.com`
- Password for all: `Password123!`

## Testing And Checks

```bash
npm run typecheck
npm run lint
npm run build
```

Note: `npm run db:push` is mapped to the SQL bootstrap because Prisma `db push` had a local schema-engine issue in this Windows workspace. Use `npm run db:reset` for a fresh local database.
