# Backend and CMS Architecture

## Recommended default

Use **Directus + PostgreSQL** if the existing repository has no usable CMS. Directus provides a data studio, REST/GraphQL APIs, file management and role permissions; it supports self-hosting or managed deployment and has a JavaScript SDK. Keep the public front end JS-first.

## Responsibilities

- Directus: content, locale variants, media metadata, partners, testimonials, service/project relations, document library and admin roles.
- Next.js: public rendering, inquiry/review API routes, server validation, SEO metadata, caching and delivery orchestration.
- PostgreSQL: persistent content and form submissions, backups and migrations.
- Object storage: original media, optimized variants, private user uploads and model files; separate public/private access.
- Email provider/CRM: configure only after owner supplies credentials, recipient and consent requirements.

## CMS collections

`services`, `projects`, `partners`, `testimonials`, `locations`, `media`, `technical_documents`, `inquiries`, `reviews`, `site_settings`, `redirects`, `translations`.

## Roles and workflow

Administrator: all content/config/users. Editor: draft/edit content and media but no secrets/roles. Reviewer: approve testimonials, technical claims and publish states. Public: read published records only; create inquiries/reviews through controlled server endpoint. Workflow: draft → review → approved → published. Reviews default to pending moderation.

## Alternative

If the repo already contains a stable .NET or other API backend, retain and extend it rather than introducing a second backend. Inspect actual API contracts and CMS ownership before choosing Directus.
