# SEO Specification

- Server-render primary content; service/project copy must not require client JS.
- Unique title/description per home, service and project page.
- Canonical per locale; `hreflang` only for completed equivalents.
- Generated XML sitemap, checked-in robots config, 301 redirects from all old routes.
- Local approved Open Graph images; descriptive filenames and alt text.
- Noindex drafts, preview routes, admin and internal search results.
- Breadcrumbs and internal links between service and project relations.

Use `Organization` and `WebSite` structured data where appropriate. Add `LocalBusiness` or separate location nodes only after the owner confirms addresses, geolocation and public contact semantics. Never invent opening hours, coordinates, social profiles, ratings or aggregate review markup.

QA staging with crawl: canonicals, hreflang, redirects, broken links, duplicate titles, HTTP status, sitemap coverage and rendered HTML.
