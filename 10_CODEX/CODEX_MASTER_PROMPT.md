# CODEX MASTER IMPLEMENTATION PROMPT — ÖZALUMINUM

**Execution target:** Codex 6.3 — High reasoning level  
**Design skill:** Astra Web Studio (activate and follow if available in the Codex environment)  
**Project:** Complete production redesign of ÖZALUMINUM  
**Primary source:** https://ozaluminum.az/az  


---

## 0. Mission and completion rule

You are the implementation team for the complete redesign of ÖZALUMINUM, an architectural aluminium and façade systems company. Deliver the actual complete website in the supplied repository — not a static concept, not a homepage-only prototype and not a screenshot recreation.

Implement every published route, content type, navigation path, form workflow, responsive state and agreed interactive feature described by this pack. Work in controlled phases, but do not stop after the first phase or after the homepage. Continue until every required acceptance gate passes or a concrete external blocker (missing owner data, credential, CAD asset or environment access) is documented with the exact item blocked and a usable fallback completed.

Never claim a feature is implemented unless it works in the running application and has been tested. Never claim original media has been migrated unless the binary exists locally, the checksum is recorded and the final pages use that local asset.

## 1. Mandatory first actions

1. Read the entire Development Pack, especially:
   - `README.md` and `STATUS_AND_LIMITATIONS.md`;
   - `01_SOURCE_RESEARCH/` in full, including JSON and CSV inventories;
   - all files in `04_DESIGN_SYSTEM/` and `05_WEBSITE_ARCHITECTURE/`;
   - all files in `06_INTERACTIVE_EXPERIENCES/` and `07_3D_ASSETS/`;
   - all files in `08_TECHNICAL_ARCHITECTURE/` and `09_QUALITY_ASSURANCE/`.
2. Activate Astra Web Studio in the Codex environment. Inspect its actual skill instructions and apply them to visual craft, component hierarchy and iteration. Do not invent skill commands/tool names or claim activation if the skill is unavailable. If unavailable, continue from the explicit design system in this pack and record that fact.
3. Inspect the repository before editing. Record framework, package manager, runtime, route structure, existing assets, APIs, backend, hosting/deployment and tests.
4. Create a baseline report and commit/checkpoint or backup before substantial changes. Do not delete existing content, assets, environment variables, API routes or project configuration without first identifying their purpose.
5. Decide whether this is an existing app or a new repo. Adapt to an existing working stack. If new, use the JS-first recommendation in `08_TECHNICAL_ARCHITECTURE/` unless current constraints justify another choice.
6. Produce a requirement-to-file/test matrix. Every requirement must have an implementation location and a verification method.

## 2. Business data rules — non-negotiable

The primary Azerbaijani source is the content authority. The old website is a content/data source, never the design reference.

Preserve all 18 service categories:
1. Facade works — Fasad işləri
2. Aluminium windows and doors — Alüminium pəncərə və qapılar
3. Partition systems — Arakəsmə sistemləri
4. ACP Works — Alkopan işləri
5. Porcelain stoneware facades — Kermoqranit fasadlar
6. Aluminium façade — ALÜMİNİUM CƏBHƏ
7. Sliding systems — SÜRGÜ
8. Skylight — SKYLİGHT
9. Aluminium sheets — ALUMİNİUM LÖVHƏ
10. Travertine cladding — TRAVERTİNE ÜZLƏMƏLƏRİ
11. Aluminium railings — ALÜMİNİUM MƏHƏCCƏRLƏR
12. Decorative box profiles — DEKORATİVE QUTU PROFİLLƏRİ
13. Terra cotta works — TERRA COTTA İŞLƏRİ
14. Sun breakers — Günəş qırıcılar
15. C60 system — c60 sistemi
16. Photocell doors — Fotosel qapıları
17. Fire exit doors — Yanğın keçid qapıları
18. Ventilation covers — Havalandırma qapaqları

Keep these five pages even though source copy is empty or nearly empty: Sun breakers, C60 system, Photocell doors, Fire exit doors and Ventilation covers. Do not fabricate descriptions, benefits, drawings or technical claims. Use `needs-owner-input` state and create the page structure with a clear CMS draft state.

Preserve all 11 project records and route identity from `01_SOURCE_RESEARCH/project-inventory.json`. In particular, keep the difference between property/complex description and ÖZALUMINUM's delivered scope. Only fill the `ozaluminumScope` field from verified source associations or explicit owner approval. Do not transform a developer's property marketing copy into a claim that ÖZALUMINUM built all of that property.

Preserve partner names: Çuhandaroğlu, Albond, Altis, Asaş, Bildex, Burak alüminyum, Metak, Pimapen, Rehau and Schüco. Do not manufacture logos or rename partners. Use original logo binaries only after retrieval and usage-right confirmation.

Preserve four testimonials verbatim from `01_SOURCE_RESEARCH/testimonials-inventory.json`, with their names, roles and displayed five-star rating. Confirm identities, quote accuracy and consent with the owner before public relaunch. New review submissions default to moderation/pending.

Preserve source statistics (9 years, 90+ projects, 100+ employees) in CMS as unapproved source claims. Do not publish them as current verified numbers until owner approval.

Preserve contact data:
- +994 70 238 66 38
- +994 70 238 66 48
- info@ozaluminum.az
- Main contact/office: Zaur Nudiraliyev Street 79, Narimanov District, Baku, Azerbaijan.
- Showroom: Ziya Bunyadov Avenue 67A, Binagadi District, Baku, Azerbaijan.

Do not merge the two addresses. The showroom keeps its own label. Map pins/coordinates must be verified; never guess coordinates.

## 3. Source migration and media acquisition

Before replacing the old implementation, complete a source-to-new-site migration audit. Use `01_SOURCE_RESEARCH/source-page-inventory.csv`, service/project JSON and `02_MEDIA_LIBRARY/media-manifest.csv` as the migration checklist.

The research environment discovered seven original image URLs, but did not download their binary files. The manifest marks them as not locally retrieved. From an environment with permitted network access:

1. Download each known source media file from its exact URL; check response status, content type, file signature, byte size and dimensions.
2. Verify its association visually against its source page and owner media records. The Xətai DOST photo association is visually confirmed from the detail route, but still download the binary and verify its original asset metadata.
3. Save original binaries with descriptive filenames in the repository's local media convention. Never hotlink legacy images in the final UI.
4. Generate responsive AVIF/WebP variants; retain original archive and a manifest with SHA-256, width, height, format, size, alt text and rights status.
5. Retrieve remaining project galleries, service photography, partner marks and reviewer image from the source CMS/owner. The seven URLs are not a complete media-library claim.
6. If access or permission prevents download, log the exact failed URL and request owner-provided originals. Do not substitute generic stock/AI imagery and do not mark the asset as migrated.

`02_MEDIA_LIBRARY/generated-concept-visuals/ozaluminum-hero-concept.png` is generated concept art. It is not an actual ÖZALUMINUM project. Use only for layout exploration or a clearly labelled design mock-up; never place it in the real project portfolio or imply the depicted building was delivered by the company.

## 4. Creative and visual requirements

Apply `04_DESIGN_SYSTEM/` as the exact starting direction:

- Concept: **Precision in Light / Architectural Engineering Luxury**.
- Main surfaces: warm canvas `#F7F5F0`, paper `#FCFBF8`.
- Text: graphite `#252B2F`, secondary slate `#53636B`.
- Material neutral: aluminium `#AEB8BC`, stone `#D8D1C6`.
- Emphasis: deep architectural blue `#183F55`, restrained copper `#B86D4D`.
- Hairline: `#DADBD7`.
- Use light surfaces as primary mode; do not make the entire site black.
- Typography: Manrope display/headings; IBM Plex Sans body/interface; IBM Plex Mono technical labels. Self-host appropriately licensed fonts and include Latin Extended glyphs. Verify `ə, ı, ş, ç, ö, ü, ğ` on real devices.
- 4 px spacing system, 12-column desktop grid, max width 1440 px, 72 px wide-desktop margins; adapt per layout guide.
- Use editorial layouts, asymmetric image crops, varied project proportions, large numbering and precise technical annotation. Avoid repetitive identical cards.

The hero must not be an ordinary background image with text and default buttons. Build an image-led architectural composition with a deliberate crop and layered material/geometry detail. Use a subtle motion layer only after the image/content render. The primary statement and CTA must be visible immediately; no long loading overlay.

Reject: default template appearance, repeated 3-up card sections, random gradients, glassmorphism, neon, tiny low-contrast body text, floating abstract 3D shapes, fake technical data, overdone scroll animation and AI-style generic marketing filler.

## 5. Sitemap and required pages

Implement the full sitemap in `05_WEBSITE_ARCHITECTURE/sitemap.md` for AZ and EN:

- `/{locale}/` Home
- `/{locale}/solutions/` all services
- `/{locale}/solutions/{service-slug}/` all 18 detail pages
- `/{locale}/projects/` all 11 projects
- `/{locale}/projects/{project-slug}/` project details
- `/{locale}/interactive-lab/`
- `/{locale}/interactive-lab/building-explorer/`
- `/{locale}/interactive-lab/product-viewer/`
- `/{locale}/interactive-lab/material-studio/`
- `/{locale}/about/`
- `/{locale}/contact/`
- legal routes only when approved copy exists.

Preserve old route access with 301 redirects from every source `/az/service/{slug}` and `/az/project/{slug}`. Include verified English aliases. Test every mapping in `05_WEBSITE_ARCHITECTURE/url-redirect-map.csv`; avoid redirect loops.

### Home

- Premium image-led architectural hero.
- Solution families and complete 18-item service index.
- Interactive building explorer with hotspots and accessible HTML list fallback.
- Selected project features using local, owner-approved project photos and accurate metadata.
- Product/cross-section teaser; if no approved model, use static material imagery or a visibly conceptual model.
- Company advantages, only approved statistics, partners and approved testimonials.
- Strong contact/project inquiry CTA and full footer.

### Solutions index

- Search/filter by defined service group.
- All 18 services visible/reachable, including the five awaiting owner content.
- No empty or dummy cards.

### Service details

Implement all 18 routes with shared structure but individual data. Preserve source title, original description and feature bullets. Add approved photos, related projects/services, technical resources and inquiry CTA. Missing detail copy uses an explicit pending state; never fill it with generic marketing copy.

### Projects

Implement project index and all 11 details. Each detail page separates project context from delivered work. Include project address, scope and service associations only where source/owner provided them. Gallery and metadata come from verified records. Do not invent dates, architects, contractors, material systems, quantities, dimensions or awards.

### Interactive Lab

Make every tool navigable and honest about availability. A feature marked “coming soon” must not appear enabled. Where a model is unavailable, show static fallback with a direct service link.

### About and Contact

Use actual company-approved content, separate locations, correct phone/email links, and a working form integration. Do not fabricate team details, office hours, social links or map pins.

## 6. Localization requirements

- AZ and EN are first-class locale records.
- Existing EN is partially translated. Do not copy Azerbaijani body copy into EN. Create translation-pending CMS state and complete reviewed translation before public EN publication.
- `/ru` was not verified. Do not enable Russian navigation unless owner confirms and translations exist.
- Localize validation messages, form states, email templates, metadata, alt text, navigation and CTA strings.
- Language switch must link to a real equivalent. If unavailable, route to locale home with a clear notice or disable that unavailable locale choice.
- Include `hreflang` only for complete published equivalents.

## 7. Component and code architecture

Build reusable page templates from stable service/project IDs. Keep data separate from presentation. Create global Header, navigation, Footer, breadcrumbs, CTA, forms, project gallery, service index and technical resource components. Keep the 3D viewer in isolated client components with robust cleanup.

Recommended stack if new project or justified by repository audit:
- Next.js App Router with server-rendered/static content pages.
- React stable version compatible with the selected Next.js version.
- JavaScript-first implementation.
- CSS Modules/design tokens or existing styling approach; do not add a styling framework just to accelerate.
- Directus + PostgreSQL only if no suitable existing CMS/backend is present; otherwise preserve/extend current backend.
- Three.js for focused interactive scenes; dynamic import and lazy-load.
- GSAP/ScrollTrigger for selected sequences only; CSS for normal UI motion.

Never blindly replace package.json, lockfile, build config or APIs. Check current compatibility and security advisories, pin versions and use the repository's package manager where possible.

## 8. Data and content model

Implement models in `08_TECHNICAL_ARCHITECTURE/data-models.md`: service, project, partner, testimonial, location, media, technical document, inquiry, review and site settings. Store source fields separately from approved editorial copy. Store locale variants under stable IDs.

- Every media record includes source URL, original filename, local path, dimensions, format, checksum, alt text, rights status and content association.
- Every technical assertion includes source document, approver and approved date.
- Every review submission defaults to pending moderation.
- Every statistic is withheld until approved.
- Office and showroom are separate location records.

## 9. Forms and real backend behavior

Implement three distinct workflows:

1. Contact: name, email, phone, message.
2. Project inquiry: identity/contact, project type, location, interested service(s), user-entered approximate dimensions (not engineered), message and optional attachments.
3. Review: name, position/company, review, rating and optional image. Store pending moderation.

Use server-side validation, rate limiting, spam protection (honeypot and owner-approved CAPTCHA/Turnstile), safe upload handling, file-size/MIME validation and private storage for unmoderated uploads. Never call email provider directly from browser.

No secrets are supplied. Create documented environment-variable placeholders and `.env.example` with no real values. Until owner supplies credentials, build an integration adapter and use a local test transport only in development. Never show success unless request is stored. Test successful persistence, failed email dispatch, validation, spam block and file rejection.

## 10. 3D asset requirements

Follow `06_INTERACTIVE_EXPERIENCES/` and `07_3D_ASSETS/asset-manifest.json`.

### Building explorer

- One building scene; named nodes; hotspot registry maps each hotspot to valid service ID.
- Selected element highlights and opens the content panel.
- Panel links to service and optionally adds it to inquiry.
- Keyboard/touch/pointer support and full list fallback.
- GLB, lazy load, mobile LOD, compressed geometry and KTX2/BasisU textures.

### 360 viewer

Rotate, zoom, camera presets, reset and component list. Show accuracy status. Never claim an accurate section without source CAD.

### Exploded view

Use only verified components and assembly sequence. Possible items in the spec are not proof that every actual system contains them.

### Material studio

Only approved family, finish and orientation options. Preview appearance and configuration summary; no fake price, U-value, fire rating, load calculation or performance promise. “Submit configuration” creates an actual inquiry containing selected inputs.

### Performance and fallback

Meet the budgets in `07_3D_ASSETS/asset-manifest.json`. Load posters first and defer full models. If WebGL fails, model download fails or reduced-motion is set, retain static image and content list. Dispose WebGL resources when leaving routes.

No 3D production files were included in the research pack. Do not claim they exist. Procedural geometry is allowed only for a clearly conceptual scene. Mark each conceptual model in UI and CMS.

## 11. Motion design

- Use GSAP only where it creates a controlled architectural reveal or comparison.
- Use `gsap.matchMedia()` and `prefers-reduced-motion` handling.
- No full-page scroll hijacking.
- No important information available only through hover or animation.
- Verify no-JS/failed-JS fallback for primary service and project content.

## 12. SEO, accessibility and performance

Follow `08_TECHNICAL_ARCHITECTURE/seo-specification.md`, `09_QUALITY_ASSURANCE/accessibility-checklist.md` and `performance-budget.md`.

Required: unique localized metadata, canonical, Open Graph, sitemap, robots, tested redirects, semantic structure, keyboard support, visible focus, proper form errors and live status announcements. 3D controls have text alternatives and static fallback. Reduced motion is supported. Core Web Vitals p75 goals: LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1. Large 3D dependencies must not load on routes that do not need them.

Use Organization/WebSite structured data. Do not invent coordinates, opening hours, ratings, awards or social links. Add LocalBusiness only after owner confirms public location details.

## 13. Implementation phases — complete every phase

### Phase 0 — Repository and risk assessment

Inspect source/runtime, routes, APIs, assets and deployment. Save baseline snapshot and write architecture decision record. Create requirement-to-file/test matrix.

### Phase 1 — Content and media migration

Import all 18 services, 11 projects, partners, testimonials, contacts and source claims. Preserve raw copy/source URLs. Retrieve original media when available; verify associations and create local optimized variants. Keep unresolved fields in CMS draft state. Run data diff and content completeness report.

### Phase 2 — Design system and global shell

Implement tokens, fonts, grids, header/footer, navigation, states, forms and reusable primitives. Review desktop/mobile against art direction and revise any template-like composition.

### Phase 3 — All content pages

Build home, solutions index, 18 service details, projects index, 11 project details, lab, about and contact. Verify IDs, source data, translations, metadata and related records.

### Phase 4 — CMS/backend and inquiries

Configure CMS or preserve existing backend. Implement contact, inquiry and review submission; validate, rate-limit, store, notify and test failure states. Add private uploads and review moderation.

### Phase 5 — Interactive Lab and 3D

Build low-poly approved/concept building explorer with list fallback. Add only model assets that pass source-CAD/approval gate. Implement product viewer, exploded view and material studio. Tune mobile LOD, load states and memory cleanup.

### Phase 6 — Motion, SEO and accessibility

Add purposeful animation and reduced-motion behavior. Implement metadata, sitemap, robots, canonical, hreflang, redirects and schema. Run accessibility and keyboard walkthroughs.

### Phase 7 — QA, production build and handoff

Execute every test in `interaction-test-cases.md`; test routes/locales/responsive matrix; run production build, smoke tests, link/redirect crawl and performance audits; verify staging form delivery; create final implementation report with features, evidence, limitations, owner decisions and deployment steps.

A phase is not complete because code compiles. Complete its tests and record evidence.

## 14. Strict rejection criteria

Reject and revise any result that contains:

- Generic corporate landing page or obvious pre-built template appearance.
- Hero that is only a static background with centered text and default buttons.
- Same rounded-card layout repeated through every section.
- Random neon gradients, generic glassmorphism, cartoon illustrations or floating abstract 3D shapes.
- Stock/AI images presented as real company projects.
- Old-domain image hotlinks in production.
- Empty or fabricated project scope/service descriptions.
- Untranslated English routes.
- Fake success messages, dead buttons, inert filters or placeholder links.
- Unsupported prices, U-values, fire classifications, dimensions or engineering calculations.
- 3D with no meaningful interaction, no fallback or no keyboard-accessible alternative.
- Scroll effects that impair reading, mobile navigation or reduced-motion access.
- Broken responsive layout, poor contrast, layout shift or console errors.

## 15. Final QA gate and handoff

The website is not accepted until:

1. Every required page and route works.
2. All 18 services and 11 projects are accounted for.
3. Source content is preserved and gaps documented.
4. Every production-used media file exists locally, is verified, rights-cleared and has accurate alt text.
5. AZ/EN content is complete and no visible partial translation remains.
6. Office and showroom information remains distinct and correct.
7. Forms have working backend persistence and tested delivery; no false success.
8. Interactions work by mouse, keyboard and touch, with fallbacks.
9. 3D accuracy labels match source geometry and approval state.
10. SEO, responsive, accessibility and performance tests pass or documented exceptions are approved.
11. Production build passes in the actual deployment environment.
12. Final report lists changed files, routes, dependencies, tests, build result, media count, model count, required env variables, unresolved owner decisions and rollback instructions.

If owner input is missing, complete safe surrounding implementation and clearly state what cannot be published yet. Do not hide gaps by inventing content or data.

**Completion instruction:** Continue across all phases. A working homepage alone is not delivery. The result is the complete, tested, production-ready multi-page website plus the acceptance report.
