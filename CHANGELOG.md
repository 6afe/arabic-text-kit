# Changelog

## 1.3.2 — 2026-12-22

- Fix (issue #17): searching a ligature such as ﷲ (U+FDF2, NFKC-expands to
  الله) for a single lam returned the same original range twice, so
  `highlightArabicMatches` duplicated the character. Overlapping source
  ranges from one expansion are now merged; distinct adjacent ranges (the
  two lams in الله) remain separate matches.

## 1.3.1 — 2026-12-20

- Security: `arabicSimilarity`/`fuzzyArabicSearch` refuse inputs over 10,000 characters (Levenshtein is O(n*m); document-sized pairs took tens of seconds).

## 1.3.0

New:

- `hijriToGregorian(year, month, day, { calendar? })` and `gregorianToHijri(date, { calendar? })`
  (issue #4). Umm al-Qura by default; `islamic-civil` and `islamic` available. Impossible dates
  (month 13, day 30 in a 29-day month) and years outside the runtime's calendar tables throw
  `RangeError`. Results are calendar arithmetic and can differ by a day from a local moon sighting.

Fixes:

- CommonJS build was stale: `require("@6afe/bayan").toPersianDigits` was missing after PR #7, which
  turned CI red. Rebuilt; the existing ESM/CJS parity test caught it.
- `formatArabicCurrency(..., { words: true })` now agrees the noun with the number (`ريال واحد`,
  `ريالان`, `خمسة ريالات`, `أحد عشر ريالًا`, `مئة ريال`) instead of always using the accusative singular.
  Fractions are rounded once to minor units (0.999 SAR is one riyal, not "100 halalas"); KWD uses 3
  decimals; unsupported currency codes in words mode throw `TypeError` instead of silently using riyals;
  non-finite amounts throw `TypeError`.
- Numbers: 200 thousand/million are now `مئتا ألف` / `مئتا مليون` (was `مئتان ألف`).
- `tafqeet(n, currency?)` is unchanged (it appends the label verbatim, so `tafqeet(500)` stays `خمسمئة ريالًا`);
  use `formatArabicCurrency(n, "SAR", { words: true })` for grammatical currency wording.
- CLI tests no longer fail on Windows (file URL to path).

Tests: slugify hamza variants (issue #2), Hijri conversion round trips, currency agreement.

## 1.2.0

Rebrand: **arabic-text-kit is now Bayān (بيان)**, published on npm as
`@6afe/bayan` (the unscoped names `bayan` and `bayaan` were already taken).
No API changes. The CLI is now `bayan`, with `arabic-text-kit` kept as an
alias. The GitHub repository keeps its original name so existing links keep
working. The old `arabic-text-kit` npm package is deprecated in favour of
`@6afe/bayan`.


## 1.1.0

New:

- `fixKeyboardLayout` — fix text typed with the wrong layout (`sghl` -> `سلام`), both directions, auto-detect.
- `arabiziToArabic` / `arabicToArabizi` — Franco-Arabic chat conversion with digit letters (3=ع, 7=ح) and a common-words dictionary.
- `stemArabic` — light stemmer for search (والكتابات -> كتاب); `ARABIC_STOPWORDS`, `removeStopwords`, `tokenizeArabic`.
- `parseArabicDate` — Egyptian/Gulf and Levantine month names, Arabic digits (`١٥ يناير ٢٠٢٦`, `15 كانون الثاني 2026`).
- `formatArabicCurrency` — SAR/AED/EGP/KWD/QAR/USD, numeric or spelled out with subunits.
- `normalizeArabicPunctuation`, `arabicTextStats`, `arabicReadability`.

## 1.0.0

Stable API. Dual ESM + CommonJS builds (`import` and `require` both work),
generated from one source of truth (`npm run build:cjs`).

New:

- `highlightArabicMatches` — wrap search matches in `<mark>` (configurable),
  with HTML in the original text escaped by default.
- `parseArabicNumber` — decimals with Arabic separators (`١٬٢٣٤٫٥` → `1234.5`).
- `truncateArabic` — grapheme-safe truncation; diacritics and emoji are
  never cut in half. Optional word-boundary cutting.
- `compareArabic` / `sortArabic` — Arabic collation sorting.
- `arabicOrdinal` now covers 1–100 in both genders
  (`الخامس والعشرون`, `المئة`); larger numbers still fall back to the numeral.
- `slugifyArabic` options: `separator` and `maxLength`.
- CLI: `ordinal` command, `--version`, clean error messages with exit code 1.

Fixed:

- `findArabicMatches` returned corrupted ranges when the text contained
  emoji or other surrogate pairs before a match.
- Search now folds Persian/Urdu letters in the query as well as the text
  (`arabicContains("كتاب", "کتاب")` was `false`).
- `words()` no longer shreds vocalized words (`السَّلَامُ` stays one word).
- `slugifyArabic` folds Persian/Urdu letters instead of dropping them
  (`گل` → `kl`, was `-l`).
- `formatArabicRelativeTime` no longer says "قبل 60 دقيقة" — it promotes
  to the next unit.
- `arabicSimilarity` uses O(n) memory instead of a full matrix, and
  `fuzzyArabicSearch` validates options and prunes hopeless comparisons.
- `stripDiacritics` also removes Quranic annotation marks.
- `pluralizeArabic` uses CLDR categories via `Intl.PluralRules`
  (correct for decimals and counts like 102).

Breaking changes:

- `normalizeArabic` now folds ؤ→و and ئ→ي, folds Persian/Urdu letters, and
  decomposes presentation forms by default. Disable with
  `{ hamza: false, extendedLetters: false }`. `normalizeArabicExtended`
  remains as a readable alias.
- `arabicOrdinal(21..100)` returns words instead of the numeral string.
- `parseArabicInt` returns `null` for integers beyond
  `Number.MAX_SAFE_INTEGER` instead of an imprecise number.
- CLI `phone` with an invalid number now exits 1 with the error on stderr
  (previously printed to stdout with exit 0).
- `fuzzyArabicSearch` throws on invalid `threshold`/`limit` or non-string
  items instead of silently misbehaving.

Test suite grows to 94 tests.

## 0.4.0

- New `arabic-text-kit` CLI (`npx arabic-text-kit normalize|slug|tafqeet|…`)
  with stdin support.
- `transliterateArabic` with shadda doubling.
- `arabicOrdinal` (الأول/الأولى … العشرون) and `pluralizeArabic` with
  correct Arabic plural categories.
- `formatArabicCompact` and `formatArabicRelativeTime` (قبل ساعتين).
- `normalizeSaudiPhone` to +9665XXXXXXXX, Arabic digits accepted.
- Test suite grows to 75 tests.

## 0.3.0

- Persian/Urdu letter folding: `foldExtendedLetters`, `normalizeArabicExtended`;
  search matching now folds these letters too.
- `numberToArabicWords` and `tafqeet` for invoices and cheques.
- Arabic-aware fuzzy search: `arabicSimilarity`, `fuzzyArabicSearch`.
- `sanitizeArabicInput` and `estimateArabicReadingTime`.
- Test suite grows to 59 tests; Arabic README and improved live demo.

## 0.2.0

- Variant-insensitive search: `arabicContains`, `arabicEquals`, and
  `findArabicMatches` with ranges in the original text for highlighting.
- Bidi helpers: `ltrIsolate`, `rtlIsolate`, `stripBidiControls`.
- Numbers and dates: `parseArabicInt`, `formatArabicNumber`, `formatHijri`.
- Test suite grows to 17 tests.

## 0.1.0

- Initial release: `normalizeArabic` / `normalizeForSearch`,
  `stripDiacritics`, `stripTatweel`, digit conversion both ways,
  `containsArabic`, `arabicRatio`, `detectDirection`,
  `slugifyArabic`, and `words`.
- TypeScript types, tests, CI, and a browser demo.
