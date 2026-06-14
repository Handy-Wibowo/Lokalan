# Lokalan Design System

## Overview

Lokalan uses a Modern Nusantara direction: contemporary commerce structure, authentic local photography, restrained forest green, and clean neutral surfaces. Public pages are editorial and image-led. Buyer, seller, and admin pages are denser product interfaces.

## Theme

- Default mode follows `prefers-color-scheme`.
- Light canvas is a clean warm-neutral white, not beige.
- Dark canvas is charcoal with green-tinted elevated surfaces.
- Emerald is reserved for primary actions, selected navigation, links, and positive state.
- Amber is used for focus and pending/warning states, not decoration.

## Typography

- Family: Plus Jakarta Sans through `next/font`.
- UI/body weights: 400, 500, and 600.
- Display and important totals: 700 or 800.
- Headings use fixed responsive steps and zero letter spacing.
- Prose is limited to approximately 65-75 characters per line.

## Shape And Elevation

- Controls: 8px radius.
- Cards and media: 12px maximum radius.
- Pills: badges, status, and counters only.
- Prefer borders or low, tight shadows. Avoid combining strong borders with broad shadows.

## Layout

- Shared content width: 1280px maximum.
- Public spacing is generous with varied section composition and strong images.
- Product interfaces use compact spacing, predictable columns, and a persistent desktop role sidebar.
- Asymmetric public layouts collapse to one column below 768px.

## Components

- Buttons have default, hover, focus, active, disabled, and pending states.
- Forms use consistent labels, help/error copy, focus rings, and minimum 44px touch targets.
- Cards are reserved for repeated products, framed transactional summaries, and genuinely grouped tools.
- Empty, loading, error, and not-found states use the same visual vocabulary.
- Icons come from the existing `lucide-react` dependency.

## Motion

- Motion is functional and restrained.
- Standard transitions run for 150-250ms using `cubic-bezier(0.23, 1, 0.32, 1)`.
- Buttons use a subtle active scale around 0.98.
- Only transform and opacity are animated.
- `prefers-reduced-motion` removes nonessential transitions and animation.

## Public Surfaces

- Hero imagery is full-bleed, locally hosted, and readable in both languages.
- Product cards prioritize image, name, price, origin, seller, and verification.
- Cultural stories and articles use comfortable editorial line length.
- Avoid repeated equal feature-card grids and decorative labels over imagery.

## Product Surfaces

- Seller and admin navigation use a desktop sidebar and compact mobile disclosure.
- Metrics are quiet and comparable; numbers carry more emphasis than containers.
- Filters and forms favor standard controls over custom interactions.
- Status colors always include readable text, never color alone.
