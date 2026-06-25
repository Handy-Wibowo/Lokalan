# Order Flow

## Buyer Cart And Checkout

1. Buyer adds a product to cart from the product detail page.
2. Cart stores product quantities in `CartItem`.
3. Buyer explicitly selects domestic Indonesia or international delivery.
4. Checkout collects a structured destination, compatible mock courier/payment options, voucher, and a live order summary.
5. The server validates scope, country, carrier, and payment against allowlists and looks up the fixed shipping fee. Values posted by the browser are not trusted.
6. Product availability and stock are checked again inside the database transaction; a mismatch rolls back the complete checkout and keeps the cart intact.
7. `LOKAL10` applies a demo discount.

## Mock Shipping Options

Domestic delivery locks the country to Indonesia and requires address, city/regency, province, postal code, and phone:

- JNE Regular Mock: Rp25,000.
- J&T Express Mock: Rp45,000.
- Payment: bank transfer, card, or e-wallet mock.

International delivery requires a country other than Indonesia plus address, city, state/province, postal code, and phone:

- Pos Indonesia International Mock: Rp350,000.
- DHL Express International Mock: Rp650,000.
- Payment: card or PayPal mock.

Shipping fees, discounts, commissions, transactions, refunds, and seller order splitting are calculated in IDR. English pages display the equivalent USD amount using the fixed academic rate `Rp17,500 = $1.00`.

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

Seller views incoming orders and follows these transitions:

- `PAID` to `PROCESSING` or `CANCELLED`
- `PROCESSING` to `SHIPPED` or `CANCELLED`
- `SHIPPED` to `COMPLETED`

Changing to `SHIPPED` requires a 6-40 character mock tracking number and records `shippedAt`. Each update writes `OrderStatusHistory`.

## Review Flow

- A buyer can submit one review per order item only when the order is `COMPLETED`.
- Rating is 1-5 and the comment is 10-500 characters.
- New reviews are `PENDING`.
- Admin changes the status to `APPROVED` or `REJECTED`.
- Only approved reviews appear publicly and contribute to `Product.averageRating`.

## Mock Refund Flow

- A buyer can submit one request per order with status `PAID`, `PROCESSING`, `SHIPPED`, or `COMPLETED`.
- The reason is 20-1000 characters.
- Admin moves the request through `REVIEWING`, `RESOLVED`, or `REJECTED`.
- Resolving a request changes the mock transaction to `REFUNDED` and the stored commission amount to `0`.
- No bank, gateway, courier, or real money is involved.

## Academic Boundary

Payment status, shipping fees, tracking references, refunds, and commissions remain local simulations. Real provider SDKs, API keys, webhooks, money movement, courier booking, and parcel tracking are out of scope.
