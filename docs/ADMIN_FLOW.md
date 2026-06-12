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

Admin can view reviews at `/admin/reviews`. Local moderation actions are planned for the business-simulation milestone.

## Commission Management

Admin updates the default rate at `/admin/commissions`. Mock checkout stores the rate and calculated amount on each new order commission.

Commission values are demonstration records and are not connected to real settlement or payout services.
