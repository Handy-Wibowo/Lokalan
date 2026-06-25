# Feature Map

| Feature | Routes | Components/API | Database | Role | Status |
| --- | --- | --- | --- | --- | --- |
| Bilingual routing | `/id`, `/en`, `/api/locale` | `LanguageSwitcher`, messages JSON | n/a | All | Done |
| Homepage | `/[locale]` | `ProductCard`, `ArtisanCard` | products, categories, sellers | Public | Done |
| Catalog search/filter | `/[locale]/products` | `ProductCard` | products, categories | Public | Done |
| Product detail | `/[locale]/products/[slug]` | badges, cart forms | products, images, reviews | Public/Buyer | Done |
| Artisan profile | `/[locale]/artisans/[slug]` | `ArtisanCard` | sellers, products | Public | Done |
| Cultural articles | `/[locale]/articles`, `/[locale]/articles/[slug]` | article list/detail, `next/image` | blog_posts | Public | Done |
| Bilingual public metadata | homepage, catalog, product, category, artisan, article routes | `localizedMetadata` | public content models | Public | Done |
| Local role notifications | `/[locale]/notifications` | notification helper, header bell/count | existing orders/reviews/refunds/verifications | Buyer/Seller/Admin | Done |
| Hybrid Modern Nusantara frontend | all UI routes | `BrandLogo`, `SiteHeader`, `SiteFooter`, `RoleShell`, `CatalogFilters`, shared UI, semantic tokens | n/a | All | Done |
| Persisted Light/Dark theme | all UI routes | `ThemeToggle`, `data-theme`, `lokalan-theme` cookie, semantic tokens | n/a | All | Done |
| Locale-aware currency display | all price surfaces | `formatCurrency`, fixed `IDR_PER_USD` | IDR monetary columns | All | Done |
| Buyer auth | `/login`, `/register` | `LoginForm`, auth actions | users, carts | Buyer | Done |
| Cart | `/cart` | cart actions | carts, cart_items | Buyer | Done |
| Domestic/international mock checkout | `/checkout` | `CheckoutForm`, server allowlists | orders, order_items, transactions, commissions | Buyer | Done |
| Orders and invoice | `/orders`, `/orders/[id]`, `/invoice` | order pages | orders, status history | Buyer | Done |
| Seller registration | `/seller/register` | auth actions | users, sellers, seller_verifications | Seller | Done |
| Seller profile editing | `/seller/profile` | `SellerProfileForm`, seller action | sellers, seller_verifications | Seller | Done |
| Seller dashboard/report | `/seller/dashboard`, `/seller/reports` | filters, accessible charts, metrics | products, orders, transactions, commissions | Seller | Done |
| Seller product CRUD | `/seller/products` | `ProductForm`, seller actions | products, product_images, product_verifications | Seller | Done |
| Local product photo upload | `/seller/products/new`, `/seller/products/[id]/edit` | file preview, signature/size validation, local upload helper | product_images | Seller | Done |
| Seller order management | `/seller/orders` | seller order action | orders, status history | Seller | Done |
| Admin dashboard/report | `/admin/dashboard`, `/admin/reports` | filters, accessible charts, metrics | users, sellers, products, orders, transactions, commissions | Admin | Done |
| Product verification/badges | `/admin/products` | admin actions | products, product_verifications | Admin | Done |
| Seller verification | `/admin/sellers` | admin actions | sellers, seller_verifications | Admin | Done |
| Category management | `/admin/categories` | admin actions | categories | Admin | Done |
| Commission management | `/admin/commissions` | admin action | commission_settings, commissions | Admin | Done |
| Buyer review submission | `/orders/[id]` | order actions | reviews, order_items | Buyer | Done |
| Review moderation actions | `/admin/reviews` | admin actions | reviews, products | Admin | Done |
| Mock complaint/refund workflow | `/orders/[id]`, `/admin/refunds` | order/admin actions | refund_requests, transactions, commissions | Buyer/Admin | Done |
| Mock shipping tracking | `/orders/[id]`, `/seller/orders`, `/admin/orders` | seller actions | orders, status history | Buyer/Seller/Admin | Done |
| Presentation readiness | public and protected routes | Playwright, Axe light/dark checks, route states | isolated `prisma/test.db` | All | Done |
| Real payment/logistics providers | n/a | intentionally replaced by mock flows | transactions/orders | All | Out of Academic Scope |
| Production cloud upload/email/SMS/chat providers | n/a | local or seeded implementations only | n/a | All | Out of Academic Scope |
