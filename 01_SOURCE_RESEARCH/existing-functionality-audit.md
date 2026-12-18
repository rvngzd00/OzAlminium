# Existing Functionality Audit

**Primary source:** https://ozaluminum.az/az  
**Audit date:** 18 December 2026

| Area | Observed | Caveat |
|---|---|---|
| Homepage services | 18 service links | All 18 service detail routes were opened. |
| Project discovery | 6 homepage project cards and other project cross-links on service pages | 11 project detail routes inspected. No dedicated archive route was confirmed in the parsed pages. |
| Partners | 10 visible partner names | Individual logo binaries not retrieved. |
| Testimonials | 4 visible reviews, each with five rendered stars | Exact source copy and name/role extracted. Owner should reconfirm identities and consent. |
| Contact page | Two phone numbers, one email, office address and contact form | Backend endpoint, validation and email delivery unknown. |
| Showroom | Separate address shown on homepage | Must remain separate from office/contact address. |
| Review form | Name, position/company, review, rating select, image upload | Moderation, storage, validation and public publishing behavior unknown. |
| Map | Google map surface/link exposed on contact page | Coordinates and embed behavior not validated. |
| Footer | Contact data, service links and agency attribution | Full interaction behavior not exposed by text extraction. |
| Language routes | `/az` and `/en` observed | English sample pages contain Azerbaijani body content. `/ru` retrieval failed; status unknown. |

## Contact form

Observed fields: name, email, phone and message; submit label “Göndər”. The rendered page does not reveal the server action. Re-test on staging with a test recipient; inspect request, validation, server logs and mail delivery. Do not send a real customer inquiry as a test.

## Customer review form

Observed: name/surname, position/company, review, rating selection and image upload. Confirm file validation, maximum size, permitted file formats, anti-spam, storage, moderation, retention and whether reviews publish immediately. Recommended new behavior: pending moderation by default.

## Source routes

- Service path pattern: `/az/service/{slug}`.
- Project path pattern: `/az/project/{slug}`.
- Locale routes: `/az` and `/en`.
- Contact path: `/az/contact`.
- `sitemap.xml`, `robots.txt` and `/ru` were inaccessible to the inspection tool; check the origin directly before classifying them as missing.

## Security and privacy questions

- Where do submitted messages go and who can access them?
- Is there a privacy notice and consent language?
- Are user-uploaded images scanned and stored privately until approved?
- Is there rate limiting, a honeypot or CAPTCHA/Turnstile?
- Are inputs validated server-side and output safely escaped?

## Conclusion

The site is a content-led service/project site with visible forms and a map surface. Backend form behavior and submission reliability remain unverified. Codex must inspect the existing backend/repository before rebuilding these workflows.
