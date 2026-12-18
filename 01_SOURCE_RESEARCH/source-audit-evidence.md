# Source Audit Evidence

**Checked:** 18 December 2026  
**Primary source:** https://ozaluminum.az/az

Inspected the AZ homepage, AZ contact page, all 18 service detail routes and all 11 project detail routes. Sampled EN homepage, `/en/service/facade-works` and `/en/project/sea-breeze-marina-village`. `/ru`, sitemap and robots could not be retrieved through the browser inspection.

The homepage shows 18 service links, six featured project cards, ten partner names, four five-star reviews, review form, showroom location and figures 9 / 90+ / 100+. The four review copy texts and identities are in `testimonials-inventory.json`. Source review text is verbatim as rendered; owner consent must be confirmed.

Grand Restaurant detail has a property description, second paragraph, Sea Breeze address and seven service links. Its delivered company scope is not separately stated. Xətai DOST detail exposes an image link; its `dm.webp` association is visually confirmed by the DOST signage in the source detail image; still verify binary metadata during migration.

Seven image URLs were exposed by page navigation and recorded in `media-manifest.csv`. Direct binary download failed because the container could not resolve the source host. They are not included locally. This is not a full enumeration of all galleries or CMS media.
