# Component Design Specification

## Global shell

- **Header:** transparent over hero only when contrast is guaranteed; otherwise paper surface. Logo left, concise navigation, language switch and contact CTA. Sticky state changes to paper with a hairline bottom border.
- **Navigation:** mega-menu for Solutions grouped by application; every service remains one click from the index. Keyboard-first; Escape closes mobile drawer and focus returns to trigger.
- **Footer:** contact info, separate office/showroom blocks, service links, locale links and legal routes only when approved copy exists.

## Content components

- Editorial hero: image, display heading, factual statement, primary/secondary action, overline.
- Service index item: ordinal, title, source-approved excerpt, category and real destination; use rows or staggered editorial tiles, not generic icon cards.
- Project feature: large image, name, verified location, service tags, scope label and details link.
- Project metadata rail: location, scope, year/status only when supplied.
- Partner strip: original approved logos; names remain visible text for accessibility.
- Testimonial: verbatim approved copy, verified role, accessible star value and consent.
- Technical callout: key fact, source, document link and revision date; hide if no approved source.
- Contact panel: clickable phone/email, clear address labels, map only after geocoding verification.

## Forms

- Persistent labels, never placeholder-only.
- Inline errors tied to fields and an `aria-live` error summary.
- Upload control shows filename, size, type and remove action.
- Submission states: `idle`, `submitting`, `success`, `validation-error`, `server-error`, `rate-limited`.
- Success appears only after server confirms durable storage and configured delivery.

## 3D components

Viewer shell includes poster/fallback, loading status, model canvas, camera controls, component legend, hotspot list and accessible explanation panel. Keep controls outside the canvas. Provide “Reset view”, “View components as list” and static image alternative.

## Buttons and links

Use link semantics for navigation and button semantics for actions. Every control must have a real destination or behavior. Primary fill: graphite or deep blue; copper is a limited accent.
