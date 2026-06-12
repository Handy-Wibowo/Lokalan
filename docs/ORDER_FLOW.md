# Order Flow

## Buyer Cart And Checkout

1. Buyer adds a product to cart from the product detail page.
2. Cart stores product quantities in `CartItem`.
3. Checkout collects shipping address, mock shipping option, mock payment method, voucher placeholder, and order summary.
4. `LOKAL10` applies a demo discount.

## Mock Payment Behavior

Checkout creates orders grouped by seller. Each order receives:

- `Order` with status `PAID`
- `OrderStatusHistory` entries for `WAITING_PAYMENT` and `PAID`
- `Transaction` with status `PAID`
- `Commission` calculated from the default commission setting

These records demonstrate marketplace business logic only. They do not contact a bank, payment gateway, courier, or other external provider.

## Order Statuses

`WAITING_PAYMENT`, `PAID`, `PROCESSING`, `SHIPPED`, `COMPLETED`, `CANCELLED`.

## Seller Flow

Seller views incoming orders and can update status. Each update writes `OrderStatusHistory`.

## Review Flow

Seed data includes a completed-order review. Buyer review submission after completion is planned for a later milestone.

## Academic Boundary

Payment status, shipping fees, tracking references, refunds, and commissions remain local simulations. Real provider SDKs, API keys, webhooks, money movement, courier booking, and parcel tracking are out of scope.
