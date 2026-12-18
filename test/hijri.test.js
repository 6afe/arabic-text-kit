import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { hijriToGregorian, gregorianToHijri, formatHijri, slugifyArabic } from "../src/index.js";

const iso = (d) => d.toISOString().slice(0, 10);

test("hijriToGregorian: known Umm al-Qura dates", () => {
  assert.equal(iso(hijriToGregorian(1448, 7, 8)), "2026-12-17");
  assert.equal(iso(hijriToGregorian(1445, 9, 1)), "2024-03-11"); // Ramadan 1445
  assert.equal(iso(hijriToGregorian(1444, 1, 1)), "2022-07-30");
});

test("gregorianToHijri is the inverse of hijriToGregorian", () => {
  assert.deepEqual(gregorianToHijri(new Date("2026-12-17")), { year: 1448, month: 7, day: 8 });
  for (let i = 0; i < 400; i++) {
    const d = new Date(Date.UTC(2000, 0, 1) + i * 37 * 86400000);
    const h = gregorianToHijri(d);
    assert.equal(hijriToGregorian(h.year, h.month, h.day).getTime(), d.getTime());
  }
});

test("hijriToGregorian: civil calendar option and agreement with formatHijri", () => {
  const d = hijriToGregorian(1447, 1, 1, { calendar: "islamic-civil" });
  assert.deepEqual(gregorianToHijri(d, { calendar: "islamic-civil" }), { year: 1447, month: 1, day: 1 });
  assert.match(formatHijri(hijriToGregorian(1448, 7, 8)), /١٤٤٨/);
});

test("hijriToGregorian: rejects impossible and unsupported input", () => {
  assert.throws(() => hijriToGregorian(1448, 13, 1), RangeError);
  assert.throws(() => hijriToGregorian(1448, 1, 31), RangeError);
  assert.throws(() => hijriToGregorian(1448, 0, 1), TypeError);
  assert.throws(() => hijriToGregorian(1448.5, 1, 1), TypeError);
  assert.throws(() => hijriToGregorian(50000, 1, 1), RangeError);
  assert.throws(() => hijriToGregorian(1448, 1, 1, { calendar: "nope" }), TypeError);
  assert.throws(() => gregorianToHijri("not a date"), TypeError);
});

test("CJS build exposes the Hijri converters", () => {
  const cjs = createRequire(import.meta.url)("../src/index.cjs");
  assert.equal(iso(cjs.hijriToGregorian(1448, 7, 8)), "2026-12-17");
});

test("slugifyArabic: hamza variants (issue #2)", () => {
  assert.equal(slugifyArabic("أحمد"), "ahmd");
  assert.equal(slugifyArabic("إسلام"), "islam");
  assert.equal(slugifyArabic("آمن"), "amn");
  assert.equal(slugifyArabic("سؤال"), "swal");
  assert.equal(slugifyArabic("شئون"), "shywn");
  assert.equal(slugifyArabic("جزء"), "jz");
  assert.equal(slugifyArabic("مسؤولية"), "mswwlyh");
  assert.equal(slugifyArabic("قرآن كريم"), "qran-krym");
  assert.equal(slugifyArabic("ءأإآ"), "aia");
});

import { formatArabicCurrency, numberToArabicWords } from "../src/index.js";

test("currency words agree the noun with the number", () => {
  const w = (n, c = "SAR") => formatArabicCurrency(n, c, { words: true });
  assert.equal(w(0), "صفر ريال");
  assert.equal(w(1), "ريال واحد");
  assert.equal(w(2), "ريالان");
  assert.equal(w(5), "خمسة ريالات");
  assert.equal(w(11), "أحد عشر ريالًا");
  assert.equal(w(100), "مئة ريال");
  assert.equal(w(1234.5), "ألف ومئتان وأربعة وثلاثون ريالًا وخمسون هللةً");
  assert.equal(w(0.5), "خمسون هللةً");
  assert.equal(w(0.999), "ريال واحد");
  assert.equal(w(-3.25, "USD"), "ناقص ثلاثة دولارات وخمسة وعشرون سنتًا");
  assert.equal(w(1.005, "KWD"), "دينار واحد وخمسة فلوس");
  assert.equal(w(200000, "EGP"), "مئتا ألف جنيه");
});

test("currency words reject unsupported codes and bad amounts", () => {
  assert.throws(() => formatArabicCurrency(5, "JPY", { words: true }), TypeError);
  assert.throws(() => formatArabicCurrency(NaN, "SAR"), TypeError);
  assert.throws(() => formatArabicCurrency("5", "SAR"), TypeError);
  assert.ok(formatArabicCurrency(5, "EUR").includes("5") || formatArabicCurrency(5, "EUR").includes("٥"));
});

test("two hundred thousand/million use the construct form", () => {
  assert.equal(numberToArabicWords(200000), "مئتا ألف");
  assert.equal(numberToArabicWords(200000000), "مئتا مليون");
  assert.equal(numberToArabicWords(200), "مئتان");
});
