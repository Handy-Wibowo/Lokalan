# Database Schema

Main schema lives in `prisma/schema.prisma`.

## Users And Roles

- `User`: account identity, hashed password, role (`BUYER`, `SELLER`, `ADMIN`), optional phone/image.
- `Seller`: one-to-one seller profile for seller users with store name, artisan name, location, bilingual descriptions, origin region, logo, verification status.

## Catalog

- `Category`: bilingual category name/description and image.
- `Product`: seller/category relation, bilingual name/description/material/cultural story, price, stock, size, origin region, verification status, badge booleans, rating, active flag.
- `ProductImage`: product image URL and bilingual alt text.

## Verification

- `SellerVerification`: seller review history, status, notes, reviewer, reviewed date.
- `ProductVerification`: product review history, status, notes, reviewer, reviewed date.

## Cart And Orders

- `Cart`: one active buyer cart.
- `CartItem`: product quantity per cart.
- `Order`: buyer, seller, shipping snapshot, voucher, totals, status, mock tracking number, and shipped date. The shipping snapshot includes `ShippingScope` (`DOMESTIC` or `INTERNATIONAL`), address, city, region/state, postal code, country, phone, selected mock carrier, and fixed shipping fee.
- `OrderItem`: product snapshot at purchase time.
- `OrderStatusHistory`: auditable status tracking for buyer/seller/admin views.

## Payment, Commission, Reviews

- `Transaction`: mock payment method/reference/status/amount.
- `Commission`: stored commission per order.
- `CommissionSetting`: default marketplace commission rate.
- `Review`: one review per order item, submitted as pending and included in product rating only after admin approval.
- `RefundRequest`: one request per order with buyer reason, admin note, reviewer, reviewed date, and mock status.
- `BlogPost`: bilingual title, excerpt, full content, local image URL, publication status, and publication date. Public routes query only `PUBLISHED` records.

All payment, shipping, commission, and refund records are local academic-demo data. The schema does not imply a connection to production providers.

All monetary columns remain integer IDR. English pages convert values only for display using the fixed rate `IDR_PER_USD = 17_500`; there are no USD database columns or foreign-currency transactions.

Notifications do not use a database model. Active items are calculated at request time from existing role-owned orders, reviews, refunds, products, sellers, and verification statuses.
