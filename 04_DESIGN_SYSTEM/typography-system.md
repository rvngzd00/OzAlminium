# Typography System

## Font families

- **Display/headings:** Manrope, weights 600–800.
- **Body/interface:** IBM Plex Sans, weights 400–600.
- **Technical labels:** IBM Plex Mono, weights 400–500.

Use properly licensed SIL Open Font License releases, self-host them and retain the license text. Include `latin-ext` glyph coverage for Azerbaijani `ə, ı, ş, ç, ö, ü, ğ`. Test `Əə Ğğ Iı İi Öö Şş Üü Çç` on Windows, macOS, iOS and Android.

## Desktop scale

| Role | Desktop size | Weight | Line height | Tracking |
|---|---:|---:|---:|---:|
| Hero display | `clamp(3.75rem, 7vw, 7.5rem)` | 700–800 | 0.92–0.98 | -0.055em |
| H1 | 64 px | 700 | 1.0 | -0.04em |
| H2 | 48 px | 650–700 | 1.05 | -0.035em |
| H3 | 30 px | 600–700 | 1.15 | -0.02em |
| H4 | 22 px | 600 | 1.25 | -0.01em |
| Body large | 19 px | 400 | 1.6 | 0 |
| Body | 16 px | 400 | 1.65 | 0 |
| UI/button | 14 px | 600 | 1.2 | 0.005em |
| Technical label | 11–12 px | 500 | 1.35 | 0.08em |
| Large statistic | 64–88 px | 650 | 0.95 | -0.04em |

## Responsive

- Hero: 58–72 px tablet, 42–52 px mobile; allow natural wrap in AZ/EN.
- H1: 48 px tablet, 36–40 px mobile.
- H2: 36 px tablet, 28–32 px mobile.
- Body: 16 px minimum on mobile.
- Technical labels: not below 10.5–11 px; shorten text instead.

## Content rules

- Sentence case for headings; reserve uppercase for short technical labels.
- Use tabular numerals for dimensions and measurements.
- Avoid faux small caps and synthetic condensed styling.
