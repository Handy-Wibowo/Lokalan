# Feature Map

| Feature | Routes | Components/API | Database | Role | Status |
| --- | --- | --- | --- | --- | --- |
| Bilingual routing | `/id`, `/en`, `/api/locale` | `LanguageSwitcher`, messages JSON | n/a | All | Done |
| Homepage | `/[locale]` | `ProductCard`, `ArtisanCard` | products, categories, sellers | Public | Done |
| Catalog search/filter | `/[locale]/products` | `ProductCard` | products, categories | Public | Done |
| Product detail | `/[locale]/products/[slug]` | badges, cart forms | products, images, reviews | Public/Buyer | Done |
| Artisan profile | `/[locale]/artisans/[slug]` | `ArtisanCard` | sellers, products | Public | Done |
| Buyer auth | `/login`, `/register` | `LoginForm`, auth actions | users, carts | Buyer | Done |
| Cart | `/cart` | cart actions | carts, cart_items | Buyer | Done |
| Mock checkout | `/checkout` | checkout action | orders, order_items, transactions, commissions | Buyer | Done |
| Orders and invoice | `/orders`, `/orders/[id]`, `/invoice` | order pages | orders, status history | Buyer | Done |
| Seller registration | `/seller/register` | auth actions | users, sellers, seller_verifications | Seller | Done |
| Seller dashboard/report | `/seller/dashboard`, `/seller/reports` | `SellerNav`, stats | products, orders | Seller | Done |
| Seller product CRUD | `/seller/products` | `ProductForm`, seller actions | products, product_images, product_verifications | Seller | Done |
| Seller order management | `/seller/orders` | seller order action | orders, status history | Seller | Done |
| Admin dashboard/report | `/admin/dashboard`, `/admin/reports` | `AdminNav`, stats | users, sellers, products, orders, commissions | Admin | Done |
| Product verification/badges | `/admin/products` | admin actions | products, product_verifications | Admin | Done |
| Seller verification | `/admin/sellers` | admin actions | sellers, seller_verifications | Admin | Done |
| Category management | `/admin/categories` | admin actions | categories | Admin | Done |
| Commission management | `/admin/commissions` | admin action | commission_settings, commissions | Admin | Done |
| Review moderation | `/admin/reviews` | display only | reviews | Admin | Planned |
| Complaint/refund workflow | n/a | placeholder model only | refund_requests | Buyer/Admin | Planned |
| Real payment/logistics | n/a | mock placeholders | transactions/orders | All | Planned |
