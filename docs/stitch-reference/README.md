# Lokalan Google Stitch Reference Package

This folder contains current-state screenshots and the redesign prompt for Google Stitch.

## Attach To Stitch

1. Upload the screenshots from `screenshots/`.
2. Upload the repository root [`DESIGN.md`](../../DESIGN.md) as the previous design-system reference.
3. Paste or upload [`GOOGLE_STITCH_PROMPT.md`](GOOGLE_STITCH_PROMPT.md).

## Screenshot Set

- `01-home-desktop-light.png`
- `02-home-desktop-dark.png`
- `03-home-mobile-light.png`
- `04-catalog-desktop-light.png`
- `05-product-detail-desktop-light.png`
- `06-buyer-orders-desktop-light.png`
- `07-seller-dashboard-desktop-light.png`
- `08-admin-dashboard-desktop-light.png`

Regenerate the screenshots while Lokalan is running on port `3010`:

```powershell
node scripts/capture-stitch-reference.mjs
```
