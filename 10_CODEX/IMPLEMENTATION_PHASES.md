# Implementation Phases and Exit Gates

| Phase | Main work | Exit gate |
|---|---|---|
| 0. Discovery | Inspect repository, APIs, assets, runtime, deploy and tests; create backup/checkpoint. | Architecture decision record and baseline status exist. |
| 1. Migration | Import 18 services, 11 projects, 10 partners, 4 reviews, contact data and source media. | Data diff; no record omitted; asset states accurate. |
| 2. Design system | Tokens, fonts, grid, navigation, components and responsive shell. | Desktop/mobile art-direction review passes. |
| 3. Pages | Home, service index/details, project index/details, lab, about and contact. | Every route resolves with correct data and no dead links. |
| 4. CMS/forms | CMS, inquiry/review endpoints, uploads and delivery adapter. | Staging tests prove storage, delivery and failure handling. |
| 5. Interactive Lab | Explorer, product viewer, exploded view, material selection with fallback. | Models approved or labelled conceptual; controls tested. |
| 6. SEO/accessibility/motion | Metadata, redirects, sitemap, hreflang, keyboard and reduced motion. | Crawl, accessibility and motion QA pass. |
| 7. Release | Performance, production build, smoke test, rollback and report. | Signed acceptance and deployment readiness report. |

No phase is accepted solely because the code compiles. Store evidence for all exit gates.
