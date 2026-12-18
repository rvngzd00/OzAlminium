# API Contracts

These are proposed interfaces, not verified existing endpoints.

## Public read

- `GET /api/content/services?locale=az`
- `GET /api/content/projects?locale=az`
- `GET /api/content/projects/{id}?locale=az`
- `GET /api/content/technical-documents?serviceId=...&locale=...`

## Inquiry

`POST /api/inquiries` required: name, email, phone or alternate contact, message, locale, consent. Optional: project type/location, service IDs, user-entered approximate dimensions and attachments. Validate server-side. Respond `201 { id, status: "received" }` only after durable storage. If storage/delivery fails, return an error and do not show success.

## Review

`POST /api/reviews` required: name, review, rating and consent; optional role/company and image. Respond `202 { status: "pending-review" }` after durable storage. Never publish automatically.

## Upload

Use controlled pre-signed upload or private API upload. Validate MIME by bytes, extension, size and image decode. Strip EXIF location unless explicitly required. Keep user submissions private until approved.

## Security

Server-side schema validation, rate limiting, honeypot/approved Turnstile, safe output escaping, no secrets in client bundles, restricted CORS where relevant, owner-approved privacy/retention policy.
