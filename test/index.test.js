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
