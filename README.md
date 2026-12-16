# arabic-text-kit

[![CI](https://github.com/6afe/arabic-text-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/6afe/arabic-text-kit/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Small, dependency-free utilities for working with Arabic text in JavaScript
and TypeScript: search normalization, diacritic removal, digit conversion,
RTL direction detection, and URL-safe Arabic slugs.

أدوات خفيفة بدون أي مكتبات خارجية للتعامل مع النصوص العربية في جافاسكريبت
وتايب سكريبت: تطبيع النص للبحث، إزالة التشكيل، تحويل الأرقام، اكتشاف اتجاه
النص، وإنشاء روابط (slugs) من عناوين عربية.

## Why?

Arabic text that *looks* the same often isn't byte-for-byte identical:
`الإدارة`, `الادارة` and `الإداره` are three different strings. That quietly
breaks search, deduplication, matching user input, and URL generation in
Arabic-language apps. This library normalizes those differences in one call.

## Install

```bash
npm install arabic-text-kit
```

Or use it directly in the browser as an ES module — there are no dependencies
and no build step.

## Usage

```js
import {
  normalizeArabic,
  stripDiacritics,
  toWesternDigits,
  toArabicDigits,
  detectDirection,
  slugifyArabic,
} from "arabic-text-kit";

normalizeArabic("الإدارةُ الحديثة");      // "الاداره الحديثه"
normalizeArabic("مدرسة") === normalizeArabic("مدرسه"); // true

stripDiacritics("السَّلَامُ عَلَيْكُمْ");   // "السلام عليكم"
toWesternDigits("عام ٢٠٢٦");              // "عام 2026"
toArabicDigits("2026");                    // "٢٠٢٦"
detectDirection("مرحبا بالعالم");          // "rtl"
slugifyArabic("مرحبا بالعالم ٢٠٢٦");      // "mrhba-balaalm-2026"
```

Search the way Arabic speakers actually type, and highlight the match in
the original text:

```js
import { arabicContains, findArabicMatches, formatHijri } from "arabic-text-kit";

arabicContains("أحمد ذهب إلى المدرسة", "احمد"); // true
findArabicMatches("الإدارة الحديثة", "الادارة");
// [{ start: 0, end: 7, text: "الإدارة" }]
formatHijri(new Date()); // e.g. "٦ رجب ١٤٤٨ هـ"
```

### Search indexing example

```js
import { normalizeForSearch } from "arabic-text-kit";

// Index once, then normalize every query the same way:
const index = articles.map((a) => normalizeForSearch(a.title));
const query = normalizeForSearch(userInput);
const hits = index.filter((title) => title.includes(query));
```

## API

| Function | Description |
| --- | --- |
| `normalizeArabic(text, options?)` | Unify alef forms, ة/ه, ى/ي, digits, diacritics and tatweel |
| `normalizeForSearch(text, options?)` | Alias of `normalizeArabic` for search call sites |
| `stripDiacritics(text)` | Remove harakat / tashkeel |
| `stripTatweel(text)` | Remove kashida stretching (ـ) |
| `toWesternDigits(text)` | ٠١٢٣ / ۰۱۲۳ → 0123 |
| `toArabicDigits(text)` | 0123 → ٠١٢٣ |
| `containsArabic(text)` | Whether any Arabic letter is present |
| `arabicRatio(text)` | Fraction of letters that are Arabic (0–1) |
| `detectDirection(text)` | `"rtl"` or `"ltr"` by majority script |
| `slugifyArabic(text)` | URL-safe Latin slug from Arabic text |
| `words(text)` | Split into words, ignoring punctuation |
| `arabicEquals(a, b)` | Equality after Arabic normalization |
| `arabicContains(text, query)` | Variant-insensitive search |
| `findArabicMatches(text, query)` | Match ranges in the original text, for highlighting |
| `ltrIsolate(text)` / `rtlIsolate(text)` | Bidi-safe wrapping for mixed-direction text |
| `stripBidiControls(text)` | Remove bidi control characters |
| `parseArabicInt(text)` | Parse integers in any Arabic/Western digit mix |
| `formatArabicNumber(value, locale?)` | Format with Arabic-Indic digits |
| `formatHijri(date, locale?)` | Format a date in the Hijri calendar |

`normalizeArabic` options: `tehMarbuta`, `alefMaksura`, `digits`,
`lowercase` — all default to `true`.

TypeScript types are included.

## Demo

Open [`examples/demo.html`](examples/demo.html) in a browser (serve the folder
with any static server, e.g. `npx serve .`) to try the functions live.

## Development

```bash
npm test   # node --test, no dependencies to install
```

## Roadmap

- [x] Hijri date formatting
- [ ] Arabic number-to-words (تفقيط)
- [ ] Optional stricter transliteration table for slugs

Issues and pull requests are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
