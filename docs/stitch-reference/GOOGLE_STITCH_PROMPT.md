# Google Stitch Prompt: Lokalan Redesign

## Design Read

Redesign a bilingual Indonesian handicrafts marketplace for modern buyers, artisans, and academic evaluators. The new direction should feel premium, elegant, culturally grounded, highly interactive, and contemporary without looking like a generic marketplace template or a traditional-themed souvenir website.

Design variance: public pages `7/10`, dashboards `3/10`.

Motion intensity: public pages `7/10`, dashboards `3/10`.

Visual density: public pages `4/10`, dashboards `7/10`.

## Primary Prompt

Create a complete responsive redesign for **Lokalan**, a bilingual Indonesian handicrafts marketplace prototype. Use the attached screenshots as the current-state reference and the attached `DESIGN.md` as the previous design-system reference. Preserve the product structure and workflows, but evolve the visual direction substantially.

The new visual language should be **Modern Nusantara**: elegant contemporary commerce, expressive editorial storytelling, excellent product photography, and subtle references to Indonesian craft through material, rhythm, composition, and color. Do not use literal batik patterns as wallpaper, ornamental ethnic borders, tourist-shop styling, excessive beige, rustic wood textures, gold luxury clichés, neon technology styling, or generic glassmorphism.

### Brand Direction

- Brand: **Lokalan**.
- Personality: authentic, curated, modern, warm, trustworthy, culturally aware.
- Primary brand color: deep tropical emerald or forest green.
- Supporting colors: true off-white, charcoal, cool stone gray, and restrained accents inspired by indigo dye, terracotta clay, or turmeric yellow.
- Use no more than one dominant accent per screen.
- Use authentic Indonesian artisan and product photography as the main cultural signal.
- Typography should feel modern and refined. Use a strong contemporary sans-serif for UI and a distinctive editorial display treatment for public storytelling only. Dashboard labels and data must remain highly readable.
- Avoid oversized headings that dominate the complete viewport. Keep hero headlines to a maximum of two lines.
- Controls should use approximately 8px radius, media and cards up to 12-16px, and pills only for status, filters, and badges.

### Public Marketplace

Design these pages:

1. Homepage.
2. Product catalog with search, category, region, and verification filters.
3. Product detail with gallery, price, stock, artisan, origin, material, cultural story, reviews, and purchase action.
4. Artisan profile.
5. Category page.
6. Cultural article list and article detail.
7. Login, registration, cart, checkout, notifications, orders, and invoice.

The homepage should use a cinematic full-width artisan photograph with readable text layered directly over the image. Keep the main CTA immediately visible. Below the hero, create an editorial flow with varied compositions for featured products, categories, cultural stories, and selected artisans. Do not repeat the same three-column card grid for every section.

Product cards should prioritize photography, product name, IDR price, region, artisan, rating, and verification. Filters should be compact on desktop and open as a bottom sheet or drawer on mobile. Product detail should use a dominant gallery and a clear sticky purchase summary without placing the complete experience inside a decorative card.

### Buyer Experience

Cart, checkout, orders, reviews, refunds, and invoice should use one consistent transaction-summary system. Keep totals, status, payment simulation, mock tracking, and next actions immediately scannable. Use responsive tables or stacked lists rather than tiny desktop tables on mobile.

### Seller And Admin Experience

Seller and admin pages are operational interfaces, not marketing pages.

- Use a stable desktop sidebar and compact mobile role navigation.
- Keep data density high but organized.
- Use restrained surfaces, clear table hierarchy, compact filters, predictable forms, and strong status indicators.
- Statistics should emphasize numbers and comparison, not decorative cards.
- Charts should be accessible and calm.
- Preserve separate buyer, seller, and admin role clarity.
- Include loading, empty, error, disabled, pending, success, and validation states.

### Motion System

The site should feel richly animated, but motion must support storytelling, spatial understanding, state change, and feedback.

Public-page motion:

- One signature hero sequence: image reveal through a soft mask or clip-path, followed by headline and CTA entrance.
- Subtle layered parallax in the hero image with limited travel.
- Scroll-linked image crops or reveals for cultural stories.
- Product grids may use a short stagger of 30-60ms, capped so content never feels delayed.
- Product images can use restrained hover zoom and cursor-aware depth on pointer devices.
- Category transitions can use image crossfades or shared visual continuity.
- Page transitions should be short crossfades with optional shared-image continuity.
- Article pages may use a lightweight reading-progress indicator.

Interaction motion:

- Button press feedback at `scale(0.97-0.98)` for 100-160ms.
- Menus, tooltips, filters, and popovers should enter in 150-250ms using a strong ease-out curve.
- Drawers and mobile filters should use an interruptible 250-350ms motion with correct transform origin.
- Cart additions should morph the button into a success state and update the cart count without a full-page interruption.
- Skeletons should fade into loaded content.
- Status changes should animate color and icon state without moving surrounding layout.
- Exit animations should be faster than entrance animations.

Motion constraints:

- Do not animate every section with the same fade-and-rise effect.
- Do not use bounce or elastic easing.
- Do not animate keyboard-driven actions.
- Avoid continuous decorative loops in dashboards.
- Prefer transforms, opacity, masks, clip-path, and isolated blur effects.
- Maintain smooth performance on mobile.
- Provide a complete `prefers-reduced-motion` alternative that removes parallax, large movement, and stagger while preserving instant state feedback.

Use these easing references:

- UI ease-out: `cubic-bezier(0.23, 1, 0.32, 1)`.
- Strong editorial reveal: `cubic-bezier(0.16, 1, 0.3, 1)`.
- On-screen movement: `cubic-bezier(0.77, 0, 0.175, 1)`.

### Responsive And Accessibility Requirements

- Design for `390x844`, `768x1024`, and `1440x900`.
- Indonesian is the default language; English is secondary.
- The `ID / EN` language switch must remain quick and preserve the current page.
- Allow for longer Indonesian and English text without clipping.
- Maintain visible keyboard focus, semantic labels, 44px touch targets, WCAG AA contrast, meaningful image alt text, and reduced-motion support.
- The desktop header must remain on one line.
- Mobile navigation must not overlap page content.
- Do not hide critical purchase or workflow actions behind hover-only behavior.

### Product Constraints

- Preserve the existing route structure and information architecture.
- Keep prices in IDR.
- Keep payment, shipping, refunds, notifications, and tracking explicitly mock or simulated.
- Do not introduce production payment gateway, logistics API, chat, cloud upload, email, or SMS concepts.
- Do not redesign Lokalan as a landing page only. The first output must represent the usable marketplace and role-based product.
- Maintain compatibility with light and dark system themes.

### Requested Stitch Output

Generate a coherent design family for:

- Homepage desktop and mobile.
- Catalog desktop and mobile.
- Product detail desktop and mobile.
- Buyer orders.
- Seller dashboard.
- Admin dashboard.
- Shared navigation, language switcher, filters, buttons, badges, forms, tables, states, and motion specifications.

The result should feel like one product across public, buyer, seller, and admin experiences: expressive and cinematic in discovery, quiet and efficient during operational work.

## Files To Attach In Google Stitch

- `DESIGN.md` from the repository root.
- All PNG files in `docs/stitch-reference/screenshots`.
- This prompt file.
