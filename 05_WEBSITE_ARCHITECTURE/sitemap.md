# Recommended Sitemap

AZ and EN are planned launch locales. RU is reserved until the owner confirms the requirement and supplies reviewed translations.

```text
/{locale}/
  /solutions/
    /{service-slug}/                 (18 detail pages)
  /projects/
    /{project-slug}/                 (11 detail pages)
  /interactive-lab/
    /building-explorer/
    /product-viewer/
    /material-studio/
  /about/
  /contact/
  /privacy/
  /terms/                            (only with approved legal text)
```

## Proposed service groups

- **Building envelope:** Facade works; Aluminium facade; ACP works; Porcelain stoneware facades; Aluminium sheets; Travertine cladding; Terra cotta works; Sun breakers.
- **Openings and access:** Aluminium windows and doors; Sliding systems; Skylight; Photocell doors; Fire exit doors.
- **Interior and architectural details:** Partition systems; Aluminium railings; Decorative box profiles; C60 system; Ventilation covers.

These are navigation groupings, not new service claims. Each service has one canonical content record.

## Locale rules

Use `/az` and `/en`; `hreflang` only for fully translated published equivalents. Keep a stable `contentId` across language records. Do not send the locale switch to an untranslated/missing page.

## Portfolio

A separate source archive URL was not confirmed in parsed pages. Add `/projects/` as a new index and preserve every old project route with redirects.
