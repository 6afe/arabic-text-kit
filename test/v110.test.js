import { test } from "node:test";
import assert from "node:assert/strict";
import * as m from "../src/index.js";

test("keyboard layout fix both ways", () => {
  assert.equal(m.fixKeyboardLayout("sghl"), "سلام");
  assert.equal(m.fixKeyboardLayout("سلام", "ar-to-en"), "sghl");
});
test("arabizi both ways", () => {
  assert.equal(m.arabiziToArabic("ana raye7 elmadrasa bukra"), "أنا رايح المدرسة بكرة");
  assert.equal(m.arabicToArabizi("أحب العربية"), "a7b al3rbya");
  assert.ok(m.arabiziToArabic("shukran ya habibi").includes("شكرًا"));
});
test("stopwords + tokenize", () => {
  assert.deepEqual(m.removeStopwords("الكتاب على الطاولة في الغرفة"), ["الكتاب", "الطاولة", "الغرفة"]);
  assert.ok(m.ARABIC_STOPWORDS.length > 50);
});
test("light stemmer", () => {
  assert.equal(m.stemArabic("والكتابات"), "كتاب");
  assert.equal(m.stemArabic("يكتبون"), "كتب");
  assert.equal(m.stemArabic("باب"), "باب");
});
test("arabic date parsing all month systems", () => {
  assert.equal(m.parseArabicDate("١٥ يناير ٢٠٢٦").toISOString(), "2026-01-15T00:00:00.000Z");
  assert.equal(m.parseArabicDate("15 كانون الثاني 2026").getUTCMonth(), 0);
  assert.equal(m.parseArabicDate("3 آذار 2025").getUTCMonth(), 2);
  assert.equal(m.parseArabicDate("31 فبراير 2026"), null);
  assert.equal(m.parseArabicDate("لا تاريخ"), null);
});
test("currency formatting + words", () => {
  assert.ok(m.formatArabicCurrency(99, "AED").includes("99"));
  assert.ok(m.formatArabicCurrency(1234.5, "SAR", { words: true }).includes("هللة"));
  assert.ok(m.formatArabicCurrency(10, "EGP", { words: true }).includes("جنيه"));
});
test("punctuation, stats, readability", () => {
  assert.equal(m.normalizeArabicPunctuation("كيف حالك?"), "كيف حالك؟");
  const st = m.arabicTextStats("السلام عليكم. كيف حالك اليوم؟");
  assert.equal(st.words, 5); assert.equal(st.sentences, 2);
  assert.ok(m.arabicReadability("السلام عليكم. كيف حالك؟") > 80);
  assert.equal(m.arabicReadability(""), 0);
});
