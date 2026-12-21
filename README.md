<div align="center">

# Bayān · بَيَان

**Make Arabic text clear to computers.**
**خلّ النص العربي واضح للكمبيوتر.**

`@6afe/bayan` · formerly `arabic-text-kit`

</div>


[![CI](https://github.com/6afe/arabic-text-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/6afe/arabic-text-kit/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/%406afe%2Fbayan)](https://www.npmjs.com/package/@6afe/bayan)
[![npm downloads](https://img.shields.io/npm/dm/%406afe%2Fbayan)](https://www.npmjs.com/package/@6afe/bayan)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**[▶ Live demo](https://6afe.github.io/arabic-text-kit/examples/demo.html)** · [اقرأ التوثيق بالعربية](README.ar.md)

> **Rebrand note:** this library was formerly published as `arabic-text-kit`.
> It is now **Bayān (بيان)** on npm as `@6afe/bayan`. The GitHub repository
> keeps its original name (`6afe/arabic-text-kit`) so existing links — including
> the Claude for Open Source application that references it — keep working.
> The old `arabic-text-kit` CLI command remains as an alias of `bayan`.



Small (~9.5 kB gzipped ESM), dependency-free utilities for working with Arabic text in JavaScript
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

## Who is this for?

- **Search in Arabic apps** — a user typing `الاداره` should find `الإدارة`.
- **Invoices and Saudi/Gulf products** — tafqeet (تفقيط), currency words with
  correct agreement (`ريالان`, `خمسة ريالات`), Saudi phone normalization.
- **Chat and user input** — fix wrong-keyboard-layout typing (`sghl` → `سلام`),
  convert Arabizi/Franco-Arabic (`ana raye7` → `أنا رايح`), clean bidi controls.
- **Content sites** — Arabic slugs, Hijri dates, reading time, grapheme-safe
  truncation that never splits diacritics or emoji.

## Install

```bash
npm install @6afe/bayan
```

Works in Node ≥ 18, browsers, Deno and Bun. Both module systems are
supported — `import { normalizeArabic } from "@6afe/bayan"` and
`const { normalizeArabic } = require("@6afe/bayan")` — with no
dependencies and no build step.

## Usage

```js
import {
  normalizeArabic,
  stripDiacritics,
  toWesternDigits,
  toArabicDigits,
  detectDirection,
  slugifyArabic,
} from "@6afe/bayan";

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
import { arabicContains, findArabicMatches, highlightArabicMatches, formatHijri } from "@6afe/bayan";

arabicContains("أحمد ذهب إلى المدرسة", "احمد"); // true
findArabicMatches("الإدارة الحديثة", "الادارة");
// [{ start: 0, end: 7, text: "الإدارة" }]
highlightArabicMatches("الإدارة الحديثة", "الادارة");
// "<mark>الإدارة</mark> الحديثة"  (HTML in the text is escaped)
formatHijri(new Date()); // e.g. "٦ رجب ١٤٤٨ هـ"
```

### Search indexing example

```js
import { normalizeForSearch } from "@6afe/bayan";

// Index once, then normalize every query the same way:
const index = articles.map((a) => normalizeForSearch(a.title));
const query = normalizeForSearch(userInput);
const hits = index.filter((title) => title.includes(query));
```

### Highlight search results in React

In an existing React app with `@6afe/bayan` installed, use
`findArabicMatches` to find spelling variants and highlight the original text.

```js
import { createElement } from "react";
import { findArabicMatches } from "@6afe/bayan";

function HighlightedArabic({ text, query }) {
  const children = [];
  let cursor = 0;

  for (const { start, end } of findArabicMatches(text, query)) {
    children.push(text.slice(cursor, start));
    children.push(createElement("mark", { key: start }, text.slice(start, end)));
    cursor = end;
  }

  children.push(text.slice(cursor));
  return createElement("span", { dir: "auto" }, children);
}

export default function App() {
  return createElement(HighlightedArabic, {
    text: "الإدارة الحديثة والإداره القديمة",
    query: "الادارة",
  });
}
```

This highlights `الإدارة` and `الإداره` without changing how either is written.
`start` and `end` are offsets into the original string, with `end` excluded,
so use `text.slice(start, end)` rather than slicing a normalized copy. If the
query is empty or has no match, the component renders the original text
without any `<mark>` elements.

The [Vue 3 example](examples/vue-highlight.md) updates the highlights as you type.

```js
fixKeyboardLayout("sghl");                    // "سلام"
arabiziToArabic("ana raye7 elmadrasa bukra"); // "أنا رايح المدرسة بكرة"
stemArabic("والكتابات");                      // "كتاب"
parseArabicDate("١٥ يناير ٢٠٢٦");             // Date 2026-01-15
formatArabicCurrency(1234.5, "SAR", { words: true });
// "ألف ومئتان وأربعة وثلاثون ريالًا وخمسون هللةً"  (2 -> "ريالان", 5 -> "خمسة ريالات")
hijriToGregorian(1448, 7, 8);                    // Date 2026-12-17 (UTC midnight, Umm al-Qura)
gregorianToHijri(new Date("2026-12-17"));       // { year: 1448, month: 7, day: 8 }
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
| `toPersianDigits(text)` | 0123 → ۰۱۲۳ |
| `containsArabic(text)` | Whether any Arabic letter is present |
| `arabicRatio(text)` | Fraction of letters that are Arabic (0–1) |
| `detectDirection(text)` | `"rtl"` or `"ltr"` by majority script |
| `slugifyArabic(text, options?)` | URL-safe Latin slug (`separator`, `maxLength` options) |
| `words(text)` | Split into words, ignoring punctuation |
| `arabicEquals(a, b)` | Equality after Arabic normalization |
| `arabicContains(text, query)` | Variant-insensitive search |
| `findArabicMatches(text, query)` | Match ranges in the original text, for highlighting |
| `highlightArabicMatches(text, query, options?)` | Wrap matches in `<mark>`, HTML-escaped by default |
| `ltrIsolate(text)` / `rtlIsolate(text)` | Bidi-safe wrapping for mixed-direction text |
| `stripBidiControls(text)` | Remove bidi control characters |
| `parseArabicInt(text)` | Parse integers in any Arabic/Western digit mix |
| `parseArabicNumber(text)` | Parse decimals too: `١٬٢٣٤٫٥` → `1234.5` |
| `formatArabicNumber(value, locale?)` | Format with Arabic-Indic digits |
| `formatHijri(date, locale?)` | Format a date in the Hijri calendar |
| `hijriToGregorian(y, m, d, {calendar?})` | Hijri → Gregorian `Date` (UTC midnight, Umm al-Qura by default; throws `RangeError` on impossible dates) |
| `gregorianToHijri(date, {calendar?})` | Gregorian → `{ year, month, day }` Hijri. Can differ by a day from local moon sighting |
| `foldExtendedLetters(text)` | Fold Persian/Urdu keyboard letters (ک ی گ…) to Arabic |
| `normalizeArabicExtended(text, options?)` | Normalization including extended letters |
| `sanitizeArabicInput(text)` | Clean user input: spacing, punctuation, bidi controls |
| `estimateArabicReadingTime(text, wpm?)` | Word count and reading-time estimate |
| `arabicSimilarity(a, b)` | 0–1 similarity after Arabic folding |
| `fuzzyArabicSearch(query, items, options?)` | Ranked fuzzy search over Arabic strings |
| `numberToArabicWords(n)` / `tafqeet(n, currency?)` | Number to Arabic words for invoices |
| `transliterateArabic(text)` | Arabic to Latin letters (محمّد → mhmmd) |
| `arabicOrdinal(n, gender?)` | Ordinal words 1–100: الأول / الأولى … الخامس والعشرون … المئة |
| `pluralizeArabic(count, forms, options?)` | Correct Arabic plural category (5 كتب، 25 كتابًا) |
| `formatArabicCompact(n, locale?)` | Compact numbers (١٢٫٥ ألف) |
| `formatArabicRelativeTime(date, options?)` | قبل ساعتين / بعد ٣ أيام |
| `truncateArabic(text, maxLength, options?)` | Grapheme-safe truncation (diacritics/emoji never split) |
| `compareArabic(a, b)` / `sortArabic(items)` | Arabic collation sorting |
| `normalizeSaudiPhone(text)` | Saudi mobile to +9665XXXXXXXX, Arabic digits accepted |
| `fixKeyboardLayout(text, direction?)` | Fix wrong-layout typing: `sghl` → `سلام` (auto-detect) |
| `arabiziToArabic(text)` / `arabicToArabizi(text)` | Franco-Arabic chat ⇄ Arabic script (3=ع، 7=ح) |
| `stemArabic(word)` | Light stemmer for search: والكتابات → كتاب |
| `ARABIC_STOPWORDS` / `removeStopwords(text)` / `tokenizeArabic(text)` | Stopword list, removal, tokenization |
| `parseArabicDate(text)` | `١٥ يناير ٢٠٢٦` / `15 كانون الثاني 2026` → Date |
| `formatArabicCurrency(amount, currency?, options?)` | SAR/AED/EGP/KWD/QAR/USD, numeric or spelled out with correct agreement (`ريالان`, `خمسة ريالات`) |
| `normalizeArabicPunctuation(text)` | ? → ؟ ، spacing fixes |
| `arabicTextStats(text)` / `arabicReadability(text)` | Counts, averages, 0–100 readability |

`normalizeArabic` options: `tehMarbuta`, `alefMaksura`, `hamza` (ؤ→و، ئ→ي),
`extendedLetters` (Persian/Urdu ک ی گ…), `digits`, `lowercase` — all default
to `true`. Presentation forms (ﷲ، ﻻ) are decomposed automatically.

TypeScript types are included.

## CLI

```bash
npx @6afe/bayan normalize "الإدارة"      # الاداره
npx @6afe/bayan slug "مرحبا بالعالم"     # mrhba-balaalm
npx @6afe/bayan tafqeet 1250             # ألف ومئتان وخمسون ريالًا
npx @6afe/bayan ordinal 25               # الخامس والعشرون
echo "محمّد" | npx @6afe/bayan transliterate
```

## Examples

Runnable, dependency-free examples in [`examples/`](examples/):

- [`search.mjs`](examples/search.mjs) — variant-insensitive search, highlighting
  in the original text, and fuzzy ranking (`node examples/search.mjs`).
- [`invoice.mjs`](examples/invoice.mjs) — tafqeet, currency words, plurals and
  Hijri dates for an invoice.
- [`chat-input.mjs`](examples/chat-input.mjs) — keyboard-layout fix, Arabizi
  conversion and input cleanup for chat boxes.
- [`demo.html`](examples/demo.html) — interactive browser demo:
  **[try it live](https://6afe.github.io/arabic-text-kit/examples/demo.html)**,
  or serve the folder locally (e.g. `npx serve .`).

## Development

```bash
npm test   # node --test, no dependencies to install
```

## Roadmap

- [x] Hijri date formatting
- [x] Arabic number-to-words (تفقيط)
- [x] Arabic-aware fuzzy search
- [x] Dual ESM + CommonJS builds, safe HTML highlighting
- [ ] Optional stricter transliteration table for slugs
- [ ] Reshaping helper for PDF/Canvas renderers

Issues and pull requests are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).
New here? Start with a
[good first issue](https://github.com/6afe/arabic-text-kit/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22):
small, scoped, and reviewed kindly. If Bayān saves you time, a ⭐ on the repo
helps other Arabic developers find it.

Thanks to our contributors so far:
[@A3GlS](https://github.com/A3GlS) (React highlighting example),
[@ab0dah](https://github.com/ab0dah) (`toPersianDigits`), and
[@mahdi-taghi](https://github.com/mahdi-taghi) (hamza slug tests).

## License

[MIT](LICENSE)
