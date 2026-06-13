# Auth And Roles

Auth uses `next-auth` credentials with bcrypt password hashes and JWT sessions. Session includes `user.id` and `user.role`.

## Buyer

Can access `/cart`, `/checkout`, `/orders`, `/orders/[id]`, and `/orders/[id]/invoice`. Completed orders allow one review per item. Eligible paid-through-completed orders allow one mock refund request. Buyer server actions require `BUYER`.

## Seller

Can access `/seller/dashboard`, `/seller/profile`, `/seller/products`, `/seller/orders`, `/seller/reviews`, and `/seller/reports`. Seller actions are scoped to the logged-in seller profile. Public profile edits keep the existing slug but reset verification to `PENDING` until an admin reviews the profile again. Order status transitions are constrained, and `SHIPPED` requires a mock tracking number.

## Admin

Can access `/admin/*` pages. Admin actions handle verification, category creation, commission rates, review moderation, and mock refund decisions.

## Protected Routes

Protected pages call `requireUser(locale, roles)` from `src/lib/permissions.ts`. Unauthorized users redirect to login or home.

## Important Rules

- Do not expose admin or seller mutations without role checks.
- Keep passwords hashed with bcrypt.
- Keep payment, shipping, refund, and external-service flows mock-only for the academic prototype.
- Do not add production provider credentials, SDKs, webhooks, or real-money behavior.
