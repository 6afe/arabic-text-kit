# Changelog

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
