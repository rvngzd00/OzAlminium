# Frontend Architecture — Recommended Default

## Repository-first rule

No implementation repository was attached or inspected. At execution time inspect package manager, framework, route structure, build scripts, hosting setup, API contracts and assets before changing architecture. Preserve working code/configuration and propose migrations rather than overwriting files.

## New-project recommendation

- React-based **Next.js App Router** for server-rendered or statically generated SEO pages.
- JavaScript-first application code. Do not convert to TypeScript merely for preference/template reasons; use compatible JS config unless a selected dependency strongly requires typed configuration.
- React stable version compatible with the selected Next.js release; validate exact compatibility at install time.
- CSS Modules or design-token-based global CSS. Do not introduce a utility framework just to accelerate a new build or produce default utility-template aesthetics.
- Three.js for focused interactive components, dynamically imported and isolated behind client boundaries.
- GSAP/ScrollTrigger only for the small number of motion sequences specified in the interaction specs.
- Optimized local image component such as `next/image`.

## Content architecture

Use stable content IDs and locale records. Render pages from service/project data, not duplicated hardcoded component trees. Keep UI components independent of the content provider so CMS can be replaced without rewriting layouts.

## Rendering

- Home, service index/detail, project index/detail and about pages should be statically pre-rendered or server-rendered from CMS data.
- Revalidate when the CMS publishes updates.
- Forms use server routes or a dedicated backend, not direct client-to-mail calls.
- 3D canvases load only on the client and only when needed; don't ship Three.js on every default route.

## Example structure

```text
src/
  app/[locale]/page.js
  app/[locale]/solutions/page.js
  app/[locale]/solutions/[slug]/page.js
  app/[locale]/projects/page.js
  app/[locale]/projects/[slug]/page.js
  app/[locale]/interactive-lab/page.js
  app/[locale]/contact/page.js
  app/api/inquiries/route.js
  app/api/reviews/route.js
  components/layout/ Header.js Footer.js LocaleSwitch.js
  components/content/ EditorialHero.js ServiceIndex.js ProjectFeature.js
  components/forms/ ContactForm.js ProjectInquiryForm.js ReviewForm.js
  components/3d/ BuildingExplorer.js ProductViewer.js ModelFallback.js
  lib/ cms.js validation.js mailer.js media.js seo.js
  styles/ tokens.css global.css
```

Adapt the exact structure after inspecting the repository; this tree is a reference, not a mandate.
