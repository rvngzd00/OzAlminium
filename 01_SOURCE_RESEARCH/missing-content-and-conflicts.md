# Content Gaps, Inconsistencies and Client Decisions

## Five services with no useful detail copy

- Günəş qırıcılar (Sun breakers)
- c60 sistemi (C60 system)
- Fotosel qapıları (Photocell doors)
- Yanğın keçid qapıları (Fire exit doors)
- Havalandırma qapaqları (Ventilation covers)

Keep all five as first-class services. Do not write technical descriptions from general knowledge and attribute them to the company. Ask the owner for description, photos, system/material details, scope, limitations and approved benefits. Until then, keep them in the service index and set detail page content status to `needs-owner-input`.

## English localization is incomplete

- The English homepage has English labels for the first five services, while later names remain Azerbaijani.
- `/en/service/facade-works` has an English title but Azerbaijani description and feature bullets.
- `/en/project/sea-breeze-marina-village` retains Azerbaijani body text and mixes translated and Azerbaijani service labels.
- Three English routes were sampled, not every English route. The issue is proven on those samples, but do not extrapolate every uninspected route without checking.

Create complete AZ/EN locale records with independent publication states. Do not let the locale switch land on a partially translated page. `/ru` could not be retrieved; confirm its route status and whether Russian is required.

## Project data completeness

The 11 project records have uneven metadata:

- Sea Breeze Marina Village: description, address and two listed service categories.
- Grand restaurant: property description, Sea Breeze address and seven listed service categories; the scope delivered by ÖZALUMINUM is not separately described.
- Sea Breeze Harbour Residence: description, address and five listed service categories.
- Park Residences 2: description, address and a long list of service categories.
- GYM KİDS: address and three service categories; no description.
- LİMON RESTORAN: address and two service categories; no description.
- PALM BEACH: “SEA BREEZE” location label and two service categories; no description.
- SKYLINE HOTEL: “SEA BREEZE” location label and two service categories; no description.
- Dream Hotel: “Sea Breeze” location label and two service categories; description is a dash.
- XƏTAİ DOST MƏRKƏZİ: address and four service categories; description is a dash.
- ZİRAAT BANK: address and one service category; description is a dash.

Property/complex descriptions on Grand Restaurant, Sea Breeze Marina Village, Harbour Residence and Park Residences describe the property, not necessarily ÖZALUMINUM's contracted work. Keep `projectContext` separate from `ozaluminumScope`. Ask the owner to confirm exact scope, image/project associations and any missing facts.

## Source statistics require confirmation

The homepage renders 9 years of experience, 90+ completed projects and 100+ employees. Preserve these source claims in the inventory, but do not publish them as current verified facts until the owner confirms the as-of date and exact definitions.

## Partners and testimonials

Ten partner names were visible: Çuhandaroğlu, Albond, Altis, Asaş, Bildex, Burak alüminyum, Metak, Pimapen, Rehau and Schüco. Names are extracted; individual logo files and rights were not retrieved/confirmed.

Four testimonials and associated names/roles were visible, each with five filled stars. Exact Azerbaijani testimonial copy is in `testimonials-inventory.json`. The fourth review includes a visible image alt label “Seymur Aliyev”; the binary file was not retrieved. Confirm each person's identity, role, wording, image rights and publication consent.

## Contact details

The contact page shows two phone numbers, one email and main office/contact address. The homepage separately labels the showroom as Ziya Bunyadov Avenue 67A, Binagadi District, Baku. Keep both records distinct; confirm the current status and exact address formatting with the owner.

## Media retrieval limitation

Seven original image URLs were exposed by page navigation and recorded in `02_MEDIA_LIBRARY/media-manifest.csv`. Direct binary download failed because the execution environment could not resolve the source host. They are **not local assets** in this archive. Codex must retrieve/validate them with network access or obtain owner-provided originals. Do not mark media migration complete until that is done. All further galleries, service photography, partner marks and review image files still need enumeration.

## Route and backend uncertainties

- `/sitemap.xml` and `/robots.txt` were inaccessible; inspect origin config.
- `/ru` could not be retrieved; this does not prove a 404.
- A standalone project archive/about page was not confirmed in parsed pages; recheck source header navigation/CMS.
- Contact and review backend behavior is unknown.

## Owner sign-off required

Five empty service descriptions; all project scopes; missing project facts; statistics; partner logo rights; testimonial identities/consent; both contact locations; AZ/EN translation; Russian requirement; form destination/privacy/retention; product technical data and any claim about system performance.
