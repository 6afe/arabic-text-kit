# Changelog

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
