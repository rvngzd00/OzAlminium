# ÖZALUMINUM redesign

19 December 2026 · Private review build · [Azerbaijani](http://127.0.0.1:3100/az) · [English](http://127.0.0.1:3100/en) · [Optimized preview](http://127.0.0.1:3110/az)

The redesign runs in the existing Next.js App Router project. The Directus export, release checks, locale routes and submission adapters remain in place. No deployment or live notification was made. This report supersedes the visual and interaction notes in the earlier [handoff](../HANDOFF.md).

## Visual review

| View | Baseline | Redesign |
| --- | --- | --- |
| Desktop | [1440](before-1440.jpg) | [Opening frame](desktop.jpg) · [Second slide](interior.jpg) · [Full page](after-1440.jpg) |
| Tablet | | [768](tablet.jpg) · [Full page](after-768.jpg) |
| Mobile | [390](before-390.jpg) | [Opening frame](mobile.jpg) · [Full page](after-390.jpg) |
| Detail views | | [Project](gallery-1440.jpg) · [Mobile gallery](gallery-390.jpg) · [Office and showroom](maps.jpg) · [Mobile pins](map-mobile-1.jpg) |

The old slider changed crops of one concept rendering. The new one uses three distinct archive images, a 6.4-second interval, direct selection, keyboard and touch navigation, pause and visibility handling. The introductory nine-year statement is repeated at editorial scale. The project collection, service index, navigation, contact forms, review carousel and footer share local typography and responsive layouts. CSS and IntersectionObserver handle motion. Reduced motion disables automatic playback and replaces the moving partner strip with a scrollable row.

The archive supplied 10 partner marks, four five-star reviews and Seymur Aliyev’s portrait. Original Azerbaijani text, punctuation and identities are preserved on both previews. The source inventory spells the first partner Çuhandaroğlu, while the archived logo reads Çuhadaroğlu. The mark is unchanged. No 90+ or 100+ claim was added. Some project records contain apparent visualisations. Those are labelled as project visuals and excluded from the featured photography. The first two hero views are service and interior references with no attribution to a completed contract.

## Interactive work

- [Building explorer](building-explorer.jpg) uses the Khatai DOST Centre image and its listed service categories. Hotspots illustrate positions. The links open services, related projects and prefilled inquiries.
- [Product viewer](product-viewer.jpg) uses showroom angles, profile photography, pan, zoom, reset and swipe. The optional [3D study](profile-concept.jpg) preserves the existing illustrative section with a continuous bevelled perimeter, cavity shading, environment reflections, OrbitControls and camera presets. Models are fetched on demand. Photo mode remains available after WebGL failure.
- [Material studio](material-studio.jpg) offers photographic surface choices and project type. The inquiry receives the selection. The approved assembly and finish branches remain gated. No verified product CAD, BOM, separation order or finish catalogue was provided. The animated assembly branch awaits a supplied model and could not be verified against a real assembly.
- [Official company links](https://ozaluminum.az/az) supplied Instagram and WhatsApp. SVGs come from [Simple Icons](https://simpleicons.org/). Google Maps supplied separate iframe URLs for [79 Zaur Nudirəliyev](https://www.google.com/maps/search/?api=1&query=40.4128165%2C49.8559525) and [67A Ziya Bünyadov](https://www.google.com/maps/search/?api=1&query=40.4256601%2C49.8789444). Maps confirmed address pins only. Confirm the business entrances before launch. The embeds load when near the viewport, so offscreen frames can be blank in full-page captures.

## QA and release

- [Production compilation](build.log) and [crawl](crawl.log) passed. 76 AZ/EN routes, 58 redirects, 18 services, 11 projects and 256 media variants were checked.
- [Layout matrix](responsive.json) covers 760 Chrome and 36 WebKit checks. [Interaction and axe checks](browser.log) covered navigation, galleries, WebGL, keyboard, touch, filtering, validation and fallback modes. [Showcase tests](showcase.log) cover timing, simulated tab visibility, review fidelity, social links and maps. Firefox failed to launch a profile on this Mac, including with a fresh explicit profile. Physical devices, real screen readers and field performance remain unverified.
- [Backend](forms.log) and [browser submissions](form-browser.log) passed using isolated development storage and test notifications. The unconfigured optimized preview rejected a browser submission with HTTP 403 and showed an error. Production delivery requires authorized domain, database, private storage, trusted proxy, Turnstile, notification credentials and a verified recipient. Confirm privacy, retention and moderation settings before enabling customer traffic.
- Obtain publication rights for photographs, partner marks and the portrait, testimonial consent, approved AZ/EN copy, the five missing service descriptions, replacement aluminium-sheet photography and confirmation of each project’s scope. The existing public release check remains active.

## Implementation notes

[DM Sans](https://github.com/google/fonts/blob/main/ofl/dmsans/OFL.txt) and [Source Serif 4](https://github.com/google/fonts/blob/main/ofl/sourceserif4/OFL.txt) use SIL OFL 1.1. Their local subsets and the IBM Plex Mono pair passed Azerbaijani character checks, including upper- and lowercase schwa. The evaluated Instrument Sans and Instrument Serif files lacked both schwas. Rebuild fonts with scripts/fonts.py using fontTools and Brotli. Run scripts/showroom.mjs with Node to regenerate the extra archive derivatives, then npm run build to apply the existing rights filter.

The browser audit included [KASSO](https://kasso.com.tr/en), [Torre Dupla](https://www.torredupla.com/en/), [LAMIQ](https://www.lamiq.pl/en/configurator/buildings), [MORAD](https://www.morad.pl/en/), [TECHNAL](https://www.technal.com/en-int/professionals/explore/architects), [ArcelorMittal](https://buildingsolutions-romania.arcelormittal.com/en/inspiration), [Immersive Garden](https://immersive-g.com/) and [Lusion](https://lusion.co/). The design draws on material close-ups, paired controls and views, and restrained transitions. [Codrops](https://tympanus.net/codrops/2026/05/27/whooshes-snaps-and-shaders-adrien-vanderpotte-and-the-feeling-of-the-interface/) presented a browser challenge, so the article was reviewed through its indexed text.
