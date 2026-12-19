# ÖZALUMINUM presentation redesign

## Run locally

```sh
npm run dev
```

The private preview defaults to presentation mode. The inquiry and review forms validate in the browser and explain that they do not send or store information.

## Vercel presentation deployment

Import the repository into Vercel with the Next.js preset. Set `NEXT_PUBLIC_SITE_MODE=presentation` and leave `SITE_MODE` unset. Do not add a database or mail-provider credentials. Build with `npm run build`. The existing build preparation publishes the local presentation media from the selected archive. Preview routes remain noindex.

## Later backend integration

Configure the website deployment with `SITE_MODE=public`, `NEXT_PUBLIC_SITE_MODE=integration`, `NEXT_PUBLIC_SITE_URL=https://the-approved-site-host`, and `API_BASE_URL=https://the-api-origin`. The separate API origin receives the existing `/api/inquiries`, `/api/reviews`, and `/api/content/*` contracts through a same-origin rewrite. Configure the existing private storage, database, Turnstile, trusted proxy and mail environment on the server that handles submissions. Secrets stay server side. Do not set `NEXT_PUBLIC_API_BASE_URL` to a credentialed URL or a path. Ensure the upstream endpoints implement the existing handlers before enabling integration.

The public content release still checks its reviewed bilingual release copy and cleared media. The current Development Pack has no approved public release, so `SITE_MODE=public npm run build` remains intentionally blocked until those owner approvals arrive.

## Decisions and available material

- The opening blue-hour image was generated for this presentation, is marked conceptually in its alt text, and does not appear in the completed-project collection.
- Ten archived partner logo images and four exact source testimonials were retained.
- The six-piece profile study uses generated geometry and illustrative materials, with controls for orbit, zoom, camera views, finish, fullscreen and assembly. It is not manufacturer CAD or an engineering specification.
- The façade explorer uses the source Khatai DOST Centre photograph and describes hotspot positions as illustrative.
- The 18 services, 11 project records, supplied galleries, existing API handlers, submission validation, private storage adapters, CMS exports and database schema remain in the repository.
- Office and showroom embeds use the supplied distinct Google Maps sources.

## Verification

`npm run build`, `npm test`, `npm run browser`, `npm run responsive`, `npm run forms`, and `node tests/showcase.mjs` passed. Browser checks exercised Chromium, WebKit and the WebGL viewer. Axe reported no violations on its nine audited pages. A separate form test confirmed the presentation form produces local validation feedback with no POST request. A 320 px viewport had no horizontal overflow.

The existing browser test covers the controller, slider, galleries, routes, fallback and reduced motion. The existing durable form suite checks the preserved submission adapter using isolated development storage.
