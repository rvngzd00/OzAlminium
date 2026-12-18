# Multilingual Architecture

- AZ: primary source language and full launch requirement.
- EN: launch only when every published page has reviewed English copy.
- RU: model may be prepared, but don't enable navigation until owner confirms need and translation is supplied.

Store canonical content identity separately from locale-specific fields. Use `/{locale}/...` routes and explicit route-equivalence mapping. Localize metadata, alt text, CTA labels, validation errors, consent copy and email templates. Use canonical URLs and `hreflang` only for fully translated published equivalents. Do not mix Azerbaijani body copy into a page labelled EN.

Quality gate: scan rendered `/en` pages for untranslated Azerbaijani words, then manual review because partner/product names legitimately remain unchanged.
