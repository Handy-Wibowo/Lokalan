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

Admin can approve or reject reviews at `/admin/reviews`. Only approved reviews are public, and each decision recalculates the product average rating.

## Mock Refund Handling

Admin opens `/admin/refunds`, reviews the buyer reason, writes an optional note, and chooses `REVIEWING`, `RESOLVED`, or `REJECTED`. A resolved request marks the local transaction as refunded and sets the demonstration commission to zero.

## Commission Management

Admin updates the default rate at `/admin/commissions`. Mock checkout stores the rate and calculated amount on each new order commission.

Commission values are demonstration records and are not connected to real settlement or payout services.
