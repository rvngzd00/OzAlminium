# Interaction Specification — Overview

## Tiers

- **Tier 1:** navigation, filters, tabs, drawers, galleries, forms and accordions. Fully functional and accessible at launch.
- **Tier 2:** 3D building hotspots, 360 product view and exploded assembly. Requires approved models and fallbacks.
- **Tier 3:** finish/orientation controls, saved summary and inquiry package. Requires approved catalogue and business rules.

Motion is progressive enhancement. Every control has persistent accessible labeling/focus. Respect `prefers-reduced-motion`. Dispose 3D resources on unmount/route change. Do not collect unnecessary personal data in analytics.

Required states: `idle`, `loading`, `ready`, `error`, `fallback`, `submitting`, `success`, `validation-error`, `server-error`, `rate-limited`.

If WebGL is unavailable, the model fails or device performance is low, show a static image and equivalent HTML list. Never blank the whole section.
