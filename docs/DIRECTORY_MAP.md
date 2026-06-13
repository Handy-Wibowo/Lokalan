# Directory Map

- `src/app`: Next.js App Router pages and route handlers.
- `src/app/[locale]`: bilingual routed UI for `/id` and `/en`.
- `src/app/api/auth/[...nextauth]`: Auth.js route handler.
- `src/app/api/locale`: language switch cookie redirect.
- `src/components`: shared UI, navigation, product/artisan cards, forms.
- `src/features`: server actions grouped by auth, cart, checkout, seller, and admin.
- `src/lib`: Prisma client, auth config, permissions, i18n, formatting, slug and URL helpers.
- `src/messages`: Indonesian and English UI dictionaries.
- `src/types`: NextAuth TypeScript session/JWT augmentation.
- `prisma/schema.prisma`: database schema.
- `prisma/seed.js`: demo accounts, products, sellers, orders, and reviews.
- `prisma/init.sql`: SQL bootstrap used by `npm run db:reset`.
- `public/assets`: generated demo bitmap assets.
- `docs`: implementation and product documentation.
- `docs/INSTALLATION_GUIDE.md`: beginner Windows setup, run, update, reset, and troubleshooting guide.
- `docs/PRESENTATION_SCENARIO.md`: repeatable buyer, seller, and admin demonstration sequence.
- `scripts/reset-db.js`: local SQLite reset helper.
- `scripts/run-next.js`: selects port `3010` or fallback `3001` and starts Next.js.
