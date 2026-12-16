import { test } from "node:test";
import assert from "node:assert/strict";
import {
  stripDiacritics,
  stripTatweel,
  toWesternDigits,
  toArabicDigits,
  normalizeArabic,
  containsArabic,
  arabicRatio,
  detectDirection,
  slugifyArabic,
  words,
} from "../src/index.js";

test("stripDiacritics removes harakat", () => {
  assert.equal(stripDiacritics("السَّلَامُ عَلَيْكُمْ"), "السلام عليكم");
});

test("stripTatweel removes kashida", () => {
  assert.equal(stripTatweel("مرحبـــا"), "مرحبا");
});

test("digit conversion round-trips", () => {
  assert.equal(toWesternDigits("عام ٢٠٢٦ و ۲۰۲۶"), "عام 2026 و 2026");
  assert.equal(toArabicDigits("2026"), "٢٠٢٦");
});

test("normalizeArabic unifies equivalent spellings", () => {
  assert.equal(normalizeArabic("الإدارةُ الحديثة"), "الاداره الحديثه");
  assert.equal(normalizeArabic("على"), "علي");
  assert.equal(normalizeArabic("على", { alefMaksura: false }), "على");
  assert.equal(
    normalizeArabic("مدرسة"),
    normalizeArabic("مدرسه"),
  );
});

test("containsArabic and arabicRatio", () => {
  assert.equal(containsArabic("hello مرحبا"), true);
  assert.equal(containsArabic("hello"), false);
  assert.equal(arabicRatio("مرحبا"), 1);
  assert.equal(arabicRatio("123 !"), 0);
});

test("detectDirection follows the majority script", () => {
  assert.equal(detectDirection("مرحبا بالعالم"), "rtl");
  assert.equal(detectDirection("hello world مرحبا"), "ltr");
});

test("slugifyArabic makes URL-safe slugs", () => {
  assert.equal(slugifyArabic("مرحبا بالعالم ٢٠٢٦"), "mrhba-balaalm-2026");
  assert.equal(slugifyArabic("Hello, عالم!"), "hello-aalm");
});

test("words splits on punctuation", () => {
  assert.deepEqual(words("مرحبا، بالعالم! 2026"), ["مرحبا", "بالعالم", "2026"]);
});

test("non-string input throws a TypeError", () => {
  assert.throws(() => normalizeArabic(42), TypeError);
});

import {
  arabicEquals,
  findArabicMatches,
  arabicContains,
  ltrIsolate,
  stripBidiControls,
  parseArabicInt,
  formatArabicNumber,
  formatHijri,
} from "../src/index.js";

test("arabicEquals ignores spelling variants", () => {
  assert.equal(arabicEquals("الإدارة", "الاداره"), true);
  assert.equal(arabicEquals("كتاب", "قلم"), false);
});

test("findArabicMatches returns ranges in the original text", () => {
  const text = "الإدارة الحديثة والإداره القديمة";
  const matches = findArabicMatches(text, "الادارة");
  assert.equal(matches.length, 2);
  assert.equal(matches[0].text, "الإدارة");
  assert.equal(matches[1].text, "الإداره");
  assert.equal(text.slice(matches[0].start, matches[0].end), "الإدارة");
});

test("findArabicMatches sees through diacritics", () => {
  const matches = findArabicMatches("السَّلَامُ عليكم", "السلام");
  assert.equal(matches.length, 1);
  assert.ok(matches[0].text.startsWith("الس"));
});

test("arabicContains matches the way people type", () => {
  assert.equal(arabicContains("أحمد ذهب إلى المدرسة", "احمد"), true);
  assert.equal(arabicContains("أحمد ذهب", "خالد"), false);
});

test("bidi isolates wrap and strip cleanly", () => {
  const wrapped = `رقم الطلب ${ltrIsolate("R-K3F9A")}`;
  assert.ok(wrapped.includes("\u2066R-K3F9A\u2069"));
  assert.equal(stripBidiControls(wrapped), "رقم الطلب R-K3F9A");
});

test("parseArabicInt accepts mixed digit systems", () => {
  assert.equal(parseArabicInt("٢٠٢٦"), 2026);
  assert.equal(parseArabicInt("1٢3"), 123);
  assert.equal(parseArabicInt("١٬٢٣٤"), 1234);
  assert.equal(parseArabicInt("abc"), null);
});

test("formatArabicNumber uses Arabic-Indic digits", () => {
  assert.ok(formatArabicNumber(2026).includes("٢"));
});

test("formatHijri renders a Hijri date", () => {
  const out = formatHijri(new Date("2026-12-16T12:00:00Z"));
  assert.ok(out.length > 0);
  assert.throws(() => formatHijri("not-a-date"), TypeError);
});

import {
  foldExtendedLetters,
  normalizeArabicExtended,
  sanitizeArabicInput,
  estimateArabicReadingTime,
  arabicSimilarity,
  fuzzyArabicSearch,
  numberToArabicWords,
  tafqeet,
} from "../src/index.js";

test("foldExtendedLetters maps Persian/Urdu keyboard letters", () => {
  assert.equal(foldExtendedLetters("کتاب یوسف"), "كتاب يوسف");
  assert.equal(normalizeArabicExtended("مدرسهٔ کتاب"), "مدرسه كتاب");
  assert.equal(arabicContains("کتاب جديد", "كتاب"), true);
});

test("sanitizeArabicInput cleans spacing and punctuation", () => {
  assert.equal(sanitizeArabicInput("  مرحبا   بالعالم ، كيف حالك ؟  "), "مرحبا بالعالم، كيف حالك؟");
  assert.equal(sanitizeArabicInput("أهلا\u200F بك"), "أهلا بك");
});

test("estimateArabicReadingTime counts real words", () => {
  assert.deepEqual(estimateArabicReadingTime(""), { words: 0, minutes: 0, seconds: 0 });
  const r = estimateArabicReadingTime("مرحبا بالعالم ".repeat(90));
  assert.equal(r.words, 180);
  assert.equal(r.minutes, 1);
});

test("arabicSimilarity treats spelling variants as identical", () => {
  assert.equal(arabicSimilarity("الإدارة", "الاداره"), 1);
  assert.ok(arabicSimilarity("كتاب", "كتب") > 0.5);
  assert.equal(arabicSimilarity("", ""), 1);
});

test("fuzzyArabicSearch ranks best matches first", () => {
  const results = fuzzyArabicSearch("الادارة", ["المدرسة", "الإدارة", "الإداره"]);
  assert.equal(results[0].score, 1);
  assert.ok(results.length >= 2);
});

const TAFQEET_CASES = [
  [0, "صفر"], [1, "واحد"], [2, "اثنان"], [5, "خمسة"], [10, "عشرة"],
  [11, "أحد عشر"], [12, "اثنا عشر"], [19, "تسعة عشر"], [20, "عشرون"],
  [21, "واحد وعشرون"], [99, "تسعة وتسعون"], [100, "مئة"], [200, "مئتان"],
  [305, "ثلاثمئة وخمسة"], [1000, "ألف"], [2000, "ألفان"], [3000, "ثلاثة آلاف"],
  [11000, "أحد عشر ألفًا"], [100000, "مئة ألف"], [1250, "ألف ومئتان وخمسون"],
  [2026, "ألفان وستة وعشرون"], [1000000, "مليون"], [2000000, "مليونان"],
  [5000000, "خمسة ملايين"], [-7, "سالب سبعة"],
];
for (const [value, expected] of TAFQEET_CASES) {
  test(`numberToArabicWords(${value}) = ${expected}`, () => {
    assert.equal(numberToArabicWords(value), expected);
  });
}

test("tafqeet adds a currency label", () => {
  assert.equal(tafqeet(500), "خمسمئة ريالًا");
  assert.throws(() => numberToArabicWords(1.5), TypeError);
});

const NORMALIZE_PAIRS = [
  ["أحمد", "احمد"], ["إبراهيم", "ابراهيم"], ["آمنة", "امنه"], ["مدرسة", "مدرسه"],
  ["على", "علي"], ["موسى", "موسي"], ["السَّلَام", "السلام"], ["مرحبــا", "مرحبا"],
  ["عام ٢٠٢٦", "عام 2026"], ["کتاب", "كتاب"], ["یوسف", "يوسف"],
];
for (const [a, b] of NORMALIZE_PAIRS) {
  test(`arabicEquals("${a}", "${b}")`, () => {
    assert.equal(normalizeArabicExtended(a), normalizeArabicExtended(b));
  });
}
