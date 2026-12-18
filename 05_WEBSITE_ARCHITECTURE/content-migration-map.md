# Content Migration Map

| Legacy source | New destination | Migration rule |
|---|---|---|
| `/az` service names | `/az/solutions/` | Preserve all 18 titles as unique records. |
| `/az/service/{slug}` | `/az/solutions/{service-id}` | Keep source description/features verbatim in source fields; store edited copy separately after approval. |
| `/az/project/{slug}` | `/az/projects/{project-id}` | Preserve source description, address and listed service relationships; separate project context and delivered scope. |
| `/az/contact` | `/az/contact` | Preserve phones, email and office address; keep showroom as separate location. |
| Homepage partner names | About/footer partners | Preserve 10 names; retrieve and approve source logos. |
| Homepage testimonials | About/testimonials | Preserve four exact reviews, names, roles and stars; confirm consent. |
| Homepage statistics | About/company facts | Keep as source claims until owner confirms. |
| Homepage showroom label | Contact location | Keep separate from main office.

## Migration implementation

Each entity stores `sourceUrl`, `sourceLocale`, `sourceImportedAt` and `contentStatus`. Preserve raw source copy in a dedicated field. Record source media URL and legacy filename until binary is downloaded and hash-verified. Use stable IDs and idempotent scripts with a report for unmatched images and missing translations.
