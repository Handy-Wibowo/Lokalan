# Lokalan Design System

## Overview

Lokalan uses a hybrid Modern Nusantara direction adapted from the approved Google Stitch exploration. The Stitch layouts inform composition, typography, and image treatment, while Lokalan's real routes, bilingual content, IDR prices, role navigation, and mock workflows remain authoritative.

Public pages feel like a curated craft journal with a commerce layer. Buyer, seller, and admin pages use the same identity but remain denser and task focused.

## Theme

- The first visit defaults to Light. A header icon switches Light/Dark instantly and stores `lokalan-theme` for one year.
- The server reads the theme cookie and sets `data-theme` on `<html>` so the selected palette is present on the first rendered frame.
- Light canvas is a near-neutral white, not a beige luxury theme.
- Dark canvas is charcoal with green-tinted elevated surfaces.
- Emerald is reserved for primary actions, selected navigation, links, and positive state.
- Terracotta is a restrained editorial accent. Amber remains reserved for focus and pending/warning states.
- Both themes must retain visible focus and WCAG-readable text, control, border, status, and disabled-state contrast.

## Typography

- Editorial family: Libre Caslon Text through `next/font`, limited to public hero, story, collection, article, and artisan headings.
- Functional family: Plus Jakarta Sans for navigation, forms, prices, controls, transaction pages, and role dashboards.
- UI/body weights: 400, 500, 600, 700, and 800 where dense hierarchy requires it.
- Editorial headings use responsive steps; product UI headings use fixed steps.
- Prose is limited to approximately 65-75 characters per line.

## Shape And Elevation

- Controls: 8px radius.
- Cards and media: 12px maximum radius.
- Pills: badges, status, and counters only.
- Prefer borders or low, tight shadows. Avoid combining strong borders with broad shadows.

## Layout

- Shared content width: 1280px maximum.
- Public spacing is generous with varied collection collage, story, product, and manifesto compositions.
- Product interfaces use compact spacing, predictable columns, and a persistent desktop role sidebar.
- Asymmetric public layouts collapse to one column below 768px.

## Components

- Buttons have default, hover, focus, active, disabled, and pending states.
- Forms use consistent labels, help/error copy, focus rings, and minimum 44px touch targets.
- Cards are reserved for repeated products, framed transactional summaries, and genuinely grouped tools.
- Empty, loading, error, and not-found states use the same visual vocabulary.
- Icons come from the existing `lucide-react` dependency.
- The geometric loom mark and Libre Caslon wordmark are exposed through `BrandLogo`; the mark also works without the wordmark at compact sizes.

## Motion

- Motion is expressive on public discovery and functional on product surfaces.
- Standard transitions run for 150-250ms using `cubic-bezier(0.23, 1, 0.32, 1)`.
- Buttons use a subtle active scale around 0.98.
- Motion is limited to the hero entrance, restrained image zoom, and directional hover feedback.
- Dashboard motion remains limited to state, navigation, and control feedback.
- `prefers-reduced-motion` removes nonessential transitions and animation.

## Public Surfaces

- Hero imagery is full-bleed, locally hosted, and readable in both languages.
- Collection tiles use real category imagery and asymmetric hierarchy.
- Product cards use a 4:5 image-first composition and prioritize name, price, origin, seller, verification, and rating.
- Cultural stories and articles use comfortable editorial line length.
- Avoid repeated equal feature-card grids and decorative labels over imagery.

## Product Surfaces

- Seller and admin navigation use a desktop sidebar and compact mobile disclosure.
- Metrics are quiet and comparable; numbers carry more emphasis than containers.
- Filters and forms favor standard controls over custom interactions.
- Status colors always include readable text, never color alone.
