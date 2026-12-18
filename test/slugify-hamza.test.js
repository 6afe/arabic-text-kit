import test from "node:test";
import assert from "node:assert/strict";
import { slugifyArabic } from "../src/index.js";

test("slugifyArabic distinguishes initial alef forms and keeps them inside words", () => {
  assert.equal(slugifyArabic("أمل إيمان آمال"), "aml-iyman-amal");
  assert.equal(slugifyArabic("سأل مآذن قرأ"), "sal-madhn-qra");
});

test("slugifyArabic preserves the waw and ya carriers of hamza", () => {
  assert.equal(slugifyArabic("مؤمن لؤلؤ"), "mwmn-lwlw");
  assert.equal(slugifyArabic("بئر شاطئ"), "byr-shaty");
});

test("slugifyArabic drops standalone hamza without splitting a word", () => {
  assert.equal(slugifyArabic("قراءة"), "qrah");
  assert.equal(slugifyArabic("مَاءٌ بَارِدٌ"), "ma-bard");
});
