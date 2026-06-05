# Admin Flow

## Seller Verification

Admin opens `/admin/sellers`, selects `PENDING`, `APPROVED`, or `REJECTED`, and saves notes. The seller status and verification history are updated.

## Product Verification

Admin opens `/admin/products`, sets product verification status, and assigns badges:

- Verified Product
- Handmade
- Local Product

Product edits by sellers reset verification to pending.

## Review Moderation

Admin can view reviews at `/admin/reviews`. Full moderation actions are planned.

## Commission Management

Admin updates the default rate at `/admin/commissions`. Mock checkout stores the rate and calculated amount on each new order commission.
