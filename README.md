# Kundli maker

Vedic and Western birth charts in seven languages, with a life report of about 70 pages in English and 95 in Malayalam. Everything runs in the visitor's browser. Birth details are not sent to any server.

| File | Purpose |
|---|---|
| `index.html` | Page, styles and app logic |
| `marriage.html`, `match.js` | Marriage matching page and its rules |
| `soulmate.html` | For-fun soulmate sketch from the 7th house and Venus |
| `places.js` | Cities, coordinates and time zones |
| `core.js` | Calculations: time zones, ayanamsa, houses, dasha |
| `report.js` | English report, charts and PDF writer |
| `book-ml.js` | Malayalam jathakam book |
| `report-ml.js` | Malayalam text used by the book |
| `sky.js` | Built-in ephemeris, used first and when the library cannot load |
| `vargas.js` | 16 vargas, ashtakavarga, sunrise |
| `text.js` | English interpretation text |
| `i18n.js` | Interface text in seven languages |

Link to a language with `#ml`, `#hi`, `#ta`, `#ar`, `#ur`, `#bn` or `#en`.

Planet positions come from [Astronomy Engine](https://github.com/cosinekitty/astronomy) 2.1.19 (MIT), loaded from jsDelivr. Fonts come from Google Fonts. There is no build step.

Translations have not yet been reviewed by native speakers.
