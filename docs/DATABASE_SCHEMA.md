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
- `Order`: buyer, seller, shipping snapshot, voucher, subtotal, shipping fee, discount, total, and order status.
- `OrderItem`: product snapshot at purchase time.
- `OrderStatusHistory`: auditable status tracking for buyer/seller/admin views.

## Payment, Commission, Reviews

- `Transaction`: mock payment method/reference/status/amount.
- `Commission`: stored commission per order.
- `CommissionSetting`: default marketplace commission rate.
- `Review`: product review linked to buyer, order, and order item.
- `RefundRequest`: placeholder for a local complaint/refund simulation; no money is returned.
- `BlogPost`: bilingual placeholder article model for demonstration content.

All payment, shipping, commission, and refund records are local academic-demo data. The schema does not imply a connection to production providers.
