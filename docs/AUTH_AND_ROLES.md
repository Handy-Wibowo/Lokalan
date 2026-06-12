# Auth And Roles

Auth uses `next-auth` credentials with bcrypt password hashes and JWT sessions. Session includes `user.id` and `user.role`.

## Buyer

Can access `/cart`, `/checkout`, `/orders`, `/orders/[id]`, and `/orders/[id]/invoice`. Buyer server actions require `BUYER`.

## Seller

Can access `/seller/dashboard`, `/seller/profile`, `/seller/products`, `/seller/orders`, `/seller/reviews`, and `/seller/reports`. Seller actions are scoped to the logged-in seller profile.

## Admin

Can access `/admin/*` pages. Admin actions handle seller verification, product verification/badges, category creation, and commission rate updates.

## Protected Routes

Protected pages call `requireUser(locale, roles)` from `src/lib/permissions.ts`. Unauthorized users redirect to login or home.

## Important Rules

- Do not expose admin or seller mutations without role checks.
- Keep passwords hashed with bcrypt.
- Keep payment, shipping, refund, and external-service flows mock-only for the academic prototype.
- Do not add production provider credentials, SDKs, webhooks, or real-money behavior.
