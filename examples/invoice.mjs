// Invoice helpers: tafqeet, currency words, plurals, Hijri dates.
// Run: node examples/invoice.mjs
// In your own project: import { ... } from "@6afe/bayan";
import {
  tafqeet,
  formatArabicCurrency,
  pluralizeArabic,
  formatHijri,
  hijriToGregorian,
  normalizeSaudiPhone,
} from "../src/index.js";

const total = 1234.5;
console.log(formatArabicCurrency(total, "SAR")); // ١٬٢٣٤٫٥٠ ر.س. (locale format)
console.log(formatArabicCurrency(total, "SAR", { words: true }));
// ألف ومئتان وأربعة وثلاثون ريالًا وخمسون هللةً
console.log(tafqeet(1250)); // ألف ومئتان وخمسون ريالًا

// Correct Arabic agreement: 1 كتاب، 2 كتابان، 5 كتب، 25 كتابًا
const book = { one: "كتاب", two: "كتابان", few: "كتب", many: "كتابًا", other: "كتاب" };
for (const n of [1, 2, 5, 25]) console.log(pluralizeArabic(n, book));

console.log(formatHijri(new Date("2026-12-17"))); // Hijri date string
console.log(hijriToGregorian(1448, 7, 8).toISOString().slice(0, 10)); // 2026-12-17
console.log(normalizeSaudiPhone("٠٥٥١٢٣٤٥٦٧")); // +966551234567
