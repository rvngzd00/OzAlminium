# Baseline and architecture decision · 18 December 2026
Before edits this directory contained only the development pack (see baseline.tar.gz, verified by baseline.sha256). No Git history, application, lockfile, environment, routes, APIs, backend, CMS, deployment configuration or test suite. One PNG concept and no original photographs or models. Node 22.23.2, npm 10.9.8, local Postgres tools, Docker CLI without running daemon. Astra Web Studio instructions and applicable references read. Primary site responds to GET. No submission or deployment to the legacy host.

Use JavaScript Next App Router and React with npm lock, static locale routes from a versioned CMS snapshot, server endpoints for submissions, global CSS tokens, local fonts, lazy Three.js. Postgres with Directus in a separate runtime (Directus 12 requires Node 26), private uploads, isolated local testing. Preview is noindex. Production requires content approval and credentials. Use the existing pack unchanged as audit source.

## Traceability and planned evidence
|Master sections|Location|Verification|
|---|---|---|
|0–1, 13–15 scope, risk, release|reports, package-lock, .env.example|backup hash, build, acceptance and rollback log|
|2–3, 8 source IDs, gaps, rights, translations, claims|scripts, cms, lib, 02_MEDIA_LIBRARY|migration diff, signature and hash audit, visual contact sheets|
|4, 7, 11 visual hierarchy, typography, shell, motion|app, components, public|desktop/mobile screenshots, glyphs, reduced motion|
|5–6, 12 pages, locale routing, forms links, metadata|app/[locale], next.config.mjs, components|crawl, INT-01–04,16–18, schema, no JS|
|8–9 CMS, storage, private uploads, notifications|cms, lib, app/api|INT-05–09, local DB, failure, spam, staging when supplied|
|10–11 models, highlights, configuration, CAD gate|scripts, public, components|INT-10–15, fallback, size and input tests|
|12–15 quality and handoff|tests, reports|responsive matrix, axe, performance, owner gates|
