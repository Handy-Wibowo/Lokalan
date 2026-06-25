# Lokalan

Lokalan is a bilingual academic marketplace prototype for the **Pengembangan Startup Digital** course. It demonstrates how Indonesian artisans/UMKM can reach buyers while highlighting product authenticity, origin region, cultural stories, and verification badges.

Default locale is Indonesian at `/id`; English is available at `/en` through the quick `ID / EN` switcher.

## Academic Prototype

Lokalan is designed for local demonstration and coursework evaluation, not for production commerce. Payment, shipping, transaction references, commissions, refunds, notifications, and other external-service behavior use mock or seeded data. No real money is transferred and no payment, logistics, email, SMS, or cloud provider is contacted.

## Main MVP Features

- Public homepage, product catalog, product filters, product detail, artisan profile, category pages, and three bilingual cultural articles.
- Buyer registration/login, cart, mock checkout/payment, order tracking, invoice, moderated reviews, and mock complaint/refund requests.
- Seller registration/login, editable bilingual profile, product CRUD with validated local photo upload, constrained order status updates, mock tracking, reviews, and filtered sales analytics.
- Admin login, marketplace analytics, user/seller/product/category/order/review/refund/commission pages, verification, review moderation, and mock refund decisions.
- Read-only local notifications calculated from existing buyer, seller, and admin data, with no email, SMS, or push provider.
- Bilingual metadata for the main public pages and local generated images served from `public/assets`.
- Hybrid Modern Nusantara visual system with a geometric loom logo, Libre Caslon Text for editorial storytelling, Plus Jakarta Sans for functional UI, responsive public pages, task-focused role dashboards, and a persisted Light/Dark selector.
- Locale-aware prices: Indonesian pages display IDR, while English pages display USD at the fixed academic rate `Rp17,500 = $1.00`. Stored values and calculations remain IDR.
- Domestic and international mock checkout with structured destinations, compatible courier/payment options, live totals, and server-controlled fixed shipping fees.
- Role-based access control with password hashing.

## User Roles

- Buyer: browse, cart, checkout, order history, invoice.
- Seller/Artisan/UMKM: manage their public profile, products, orders, and mock sales reports.
- Admin: manage marketplace verification, categories, users, orders, commissions, refunds, and reports.

## Tech Stack

- Next.js 16 App Router, React 19, TypeScript
- Tailwind CSS 4
- Prisma 6.19 with SQLite
- Auth.js via `next-auth` credentials provider
- bcryptjs, Zod, lucide-react

## Installation

Requirements:

- Node.js 22 LTS recommended; minimum Node.js `20.9.0`
- npm `10` or newer, included with Node.js
- Git and a modern browser

React, Next.js, Auth.js, Prisma, Tailwind CSS, and the SQLite client are project dependencies. Do not install them globally or one by one.

```bash
git clone https://github.com/Handy-Wibowo/Lokalan.git
cd Lokalan
npm ci
```

On Windows PowerShell, create the local environment file:

```powershell
Copy-Item .env.example .env
```

Complete beginner instructions and troubleshooting are available in [docs/INSTALLATION_GUIDE.md](docs/INSTALLATION_GUIDE.md).

## Run Locally

```bash
npm run db:reset
npm run dev
```

The launcher uses `http://127.0.0.1:3010` by default. If port `3010` is unavailable, it automatically falls back to `http://127.0.0.1:3001`. `/` redirects to `/id`.

All internal links use relative routes, and logout returns to the active origin so authentication redirects stay on the selected Lokalan port.

SQLite does not require MySQL, XAMPP, or a separate database server. `npm run db:reset` creates the local database at `prisma/dev.db` and clears seller-uploaded product photos from `public/uploads/products`.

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
npm run verify
npm run test:e2e:install
npm run test:e2e
```

`npm run verify` runs typecheck, lint, and a production build. The E2E launcher uses an isolated `prisma/test.db`, selects port `3010` or fallback `3001`, and runs each specification with a fresh Windows-compatible Webpack server and database. Axe checks cover the explicit Light and Dark themes, and responsive tests cover mobile, tablet, and desktop layouts. On Windows the runner automatically uses an installed Microsoft Edge executable when Playwright Chromium is unavailable.

Use `npm run test:e2e:headed` to watch the tests. Set `PLAYWRIGHT_EXECUTABLE_PATH` only when a different compatible browser executable is required.

Note: `npm run db:push` is mapped to the SQL bootstrap because Prisma `db push` had a local schema-engine issue in this Windows workspace. Use `npm run db:reset` for a fresh local database.
