# TODO

## Final Submission

- Review and merge the Milestone 7 branch.
- Repeat clean-clone setup on a second Windows computer.
- Rehearse the final bilingual demonstration with all three roles.
- Prepare screenshots, course report, and presentation slides.

## Completed Presentation Readiness

- Added Playwright critical-flow and Axe accessibility tests.
- Added isolated `prisma/test.db` reset and automatic E2E port selection.
- Added bilingual loading, error, not-found, empty, and pending-submit states.
- Audited `390x844`, `768x1024`, and `1440x900` layouts.
- Verified installation, database reset, checks, and E2E from a clean temporary copy.

## Completed Milestone 4

- Added bilingual seller profile editing and admin reverification.
- Added shared seller/admin analytics with period and order-status filters.
- Added accessible sales-trend and order-status charts without a chart dependency.
- Added deterministic 2/12/22/45-day order seeds and a historical mock refund.
- Preserved authenticated sessions when switching locale across local hostnames and ports.

## Completed Milestone 5

- Added published-only bilingual cultural article list and detail pages.
- Added three complete seeded articles and kept draft content inaccessible.
- Added bilingual public metadata with local Open Graph images.
- Added role-isolated local notifications and active navigation counts.
- Replaced selected hero, batik, artisan, and article images with local generated assets.
- Extended Playwright, Axe, and responsive coverage; all 12 E2E tests pass.

## Completed Milestone 6

- Added the Modern Nusantara design system, Plus Jakarta Sans, and semantic color tokens.
- Added accessible light/dark palettes, later connected to the persisted Milestone 7 selector.
- Reworked public pages into a more photographic and editorial marketplace experience.
- Added responsive public navigation, collapsible catalog filters, and seller/admin role shells.
- Standardized shared controls, status badges, forms, stats, empty states, and route states.
- Verified keyboard focus, reduced motion, mobile/tablet/desktop layouts, and light/dark Axe checks.
- Made the full E2E suite deterministic by running each specification with a fresh test database and server.
- Adapted the Google Stitch exploration into the existing Next.js component system without importing its hardcoded data, USD pricing, external imagery, or unsupported features.
- Added the geometric loom wordmark, Libre Caslon editorial typography, image-first catalog cards, collection collage, richer product/artisan storytelling, and a bilingual truthful footer.

## Completed Milestone 7

- Added an explicit, accessible Light/Dark toggle that defaults to Light and persists for one year.
- Added locale-based IDR/USD display using the fixed demonstration rate `Rp17,500 = $1.00`.
- Kept all stored values, discounts, transactions, commissions, and refunds in integer IDR.
- Added domestic and international checkout modes with structured address fields.
- Added compatible mock courier/payment allowlists and server-controlled fixed shipping fees.
- Added complete shipping snapshots to buyer, seller, admin, and invoice pages.
- Added a seeded international order and four new E2E scenarios; all 16 E2E tests pass.

## Completed Submit Reliability Polish

- Replaced seller image URLs with validated local JPEG/PNG/WebP uploads and previews.
- Preserved seller form text and displayed bilingual field errors after invalid submissions.
- Added checkout field feedback and transaction-safe stock revalidation.
- Replaced the homepage academic trust message with domestic/international delivery copy.
- Added two dedicated E2E scenarios for upload and checkout rollback behavior.

## Out Of Academic Scope

- Real payment gateway and financial settlement.
- Real logistics, cloud upload, email/SMS, chat, and analytics providers.
- Production foreign-currency settlement, live exchange rates, loyalty, advertising, and B2B quotation systems.
