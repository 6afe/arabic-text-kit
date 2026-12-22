import { test } from "node:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import * as esm from "../src/index.js";
import {
  normalizeArabic,
  stripDiacritics,
  slugifyArabic,
  words,
  findArabicMatches,
  arabicContains,
  highlightArabicMatches,
  parseArabicInt,
  parseArabicNumber,
  arabicOrdinal,
  pluralizeArabic,
  formatArabicRelativeTime,
  fuzzyArabicSearch,
  arabicSimilarity,
  truncateArabic,
  sortArabic,
  compareArabic,
} from "../src/index.js";

test("findArabicMatches ranges stay correct after emoji", () => {
  const text = "😀 مرحبا بالعالم مرحبا";
  const matches = findArabicMatches(text, "مرحبا");
  assert.equal(matches.length, 2);
  for (const match of matches) {
    assert.equal(match.text, "مرحبا");
    assert.equal(text.slice(match.start, match.end), "مرحبا");
  }
});

test("search highlights each original ligature once and keeps adjacent letters separate", () => {
  assert.deepEqual(findArabicMatches("ﷲ", "ل"), [
    { start: 0, end: 1, text: "ﷲ" },
  ]);
  assert.equal(highlightArabicMatches("ﷲ", "ل"), "<mark>ﷲ</mark>");
  assert.equal(highlightArabicMatches("الله", "ل"), "ا<mark>ل</mark><mark>ل</mark>ه");

  // ا + lam-alef ligature + ل expands to two matches that share the ligature.
  assert.deepEqual(findArabicMatches("اﻻل", "ال"), [
    { start: 0, end: 3, text: "اﻻل" },
  ]);
});

test("search folds Persian/Urdu letters in both directions", () => {
  assert.equal(arabicContains("کتاب جديد", "كتاب"), true);
  assert.equal(arabicContains("كتاب جديد", "کتاب"), true);
  assert.equal(normalizeArabic("کتاب"), "كتاب");
  assert.equal(normalizeArabic("کتاب", { extendedLetters: false }), "کتاب");
});

test("normalizeArabic folds hamza carriers and presentation forms", () => {
  assert.equal(normalizeArabic("مؤمن سئل"), "مومن سيل");
  assert.equal(normalizeArabic("مؤمن", { hamza: false }), "مؤمن");
  assert.equal(normalizeArabic("ﻻ إله"), "لا اله");
});

test("stripDiacritics removes Quranic annotation marks", () => {
  assert.equal(stripDiacritics("بِسْمِ ٱللَّهِ ۖ"), "بسم ٱلله ");
});

test("words keeps diacritics attached to their word", () => {
  assert.deepEqual(words("السَّلَامُ عَلَيْكُمْ"), ["السَّلَامُ", "عَلَيْكُمْ"]);
  assert.deepEqual(words(""), []);
  assert.deepEqual(words("!!! ؟؟؟"), []);
});

test("slugifyArabic folds Persian letters and supports options", () => {
  assert.equal(slugifyArabic("گل چای پسته"), "kl-jay-bsth");
  assert.equal(slugifyArabic("مرحبا بالعالم", { separator: "_" }), "mrhba_balaalm");
  assert.equal(slugifyArabic("مرحبا بالعالم الكبير", { maxLength: 10 }), "mrhba");
  assert.equal(slugifyArabic(""), "");
  assert.throws(() => slugifyArabic("مرحبا", { separator: "--" }), TypeError);
  assert.throws(() => slugifyArabic("مرحبا", { maxLength: 0 }), TypeError);
});

test("highlightArabicMatches wraps matches and escapes HTML", () => {
  assert.equal(
    highlightArabicMatches("الإدارة الحديثة", "الادارة"),
    "<mark>الإدارة</mark> الحديثة",
  );
  assert.equal(
    highlightArabicMatches("<script>مرحبا</script>", "مرحبا"),
    "&lt;script&gt;<mark>مرحبا</mark>&lt;/script&gt;",
  );
  assert.equal(
    highlightArabicMatches("مرحبا بالعالم", "مرحبا", { open: "[", close: "]", escapeHtml: false }),
    "[مرحبا] بالعالم",
  );
  assert.equal(highlightArabicMatches("مرحبا", ""), "مرحبا");
  assert.equal(highlightArabicMatches("مرحبا", "خالد"), "مرحبا");
});

test("parseArabicNumber handles Arabic decimal and thousands separators", () => {
  assert.equal(parseArabicNumber("١٬٢٣٤٫٥"), 1234.5);
  assert.equal(parseArabicNumber("۱۲٫۵"), 12.5);
  assert.equal(parseArabicNumber("-٣٫١٤"), -3.14);
  assert.equal(parseArabicNumber("1,234.5"), 1234.5);
  assert.equal(parseArabicNumber("abc"), null);
  assert.equal(parseArabicNumber("١.٢.٣"), null);
  assert.equal(parseArabicNumber(""), null);
});

test("parseArabicInt refuses imprecise huge integers", () => {
  assert.equal(parseArabicInt("٩".repeat(25)), null);
  assert.equal(parseArabicInt("9007199254740991"), 9007199254740991);
});

test("arabicOrdinal covers 21-100 in both genders", () => {
  assert.equal(arabicOrdinal(21), "الحادي والعشرون");
  assert.equal(arabicOrdinal(21, "f"), "الحادية والعشرون");
  assert.equal(arabicOrdinal(30), "الثلاثون");
  assert.equal(arabicOrdinal(42, "f"), "الثانية والأربعون");
  assert.equal(arabicOrdinal(99), "التاسع والتسعون");
  assert.equal(arabicOrdinal(100), "المئة");
  assert.equal(arabicOrdinal(101), "101");
  assert.throws(() => arabicOrdinal(3, "x"), TypeError);
});

test("pluralizeArabic follows CLDR categories including decimals", () => {
  const book = { zero: "كتاب", one: "كتاب", two: "كتابان", few: "كتب", many: "كتابًا", other: "كتاب" };
  assert.equal(pluralizeArabic(0, book), "0 كتاب");
  assert.equal(pluralizeArabic(102, book), "102 كتاب");
  assert.equal(pluralizeArabic(1.5, book), "1.5 كتاب");
  assert.equal(pluralizeArabic(1.5, book, { arabicDigits: true }), "١٫٥ كتاب");
  assert.throws(() => pluralizeArabic(Number.NaN, book), TypeError);
  assert.throws(() => pluralizeArabic(5, {}), TypeError);
});

test("formatArabicRelativeTime never says 60 minutes", () => {
  const now = new Date("2026-12-16T12:00:00Z");
  const almostHourAgo = new Date(now.getTime() - 3599_000);
  assert.match(formatArabicRelativeTime(almostHourAgo, { now }), /ساعة/);
  const almostDayAgo = new Date(now.getTime() - 23.9 * 3600_000);
  assert.match(formatArabicRelativeTime(almostDayAgo, { now }), /أمس|يوم/);
  assert.equal(formatArabicRelativeTime(now, { now }), "الآن");
});

test("fuzzyArabicSearch validates options and items", () => {
  assert.deepEqual(fuzzyArabicSearch("كتاب", ["كتاب"], { limit: 0 }), []);
  assert.throws(() => fuzzyArabicSearch("كتاب", ["كتاب"], { limit: -1 }), TypeError);
  assert.throws(() => fuzzyArabicSearch("كتاب", ["كتاب"], { threshold: 2 }), TypeError);
  assert.throws(() => fuzzyArabicSearch("كتاب", ["كتاب", 42]), TypeError);
  assert.equal(fuzzyArabicSearch("کتاب", ["كتاب", "قلم"])[0].item, "كتاب");
});

test("arabicSimilarity handles long texts without a full matrix", () => {
  const long = "كتاب ".repeat(1000);
  assert.equal(arabicSimilarity(long, long), 1);
  assert.ok(arabicSimilarity(long, `${long}قلم`) > 0.99);
  assert.equal(arabicSimilarity("", "كتاب"), 0);
});

test("truncateArabic never cuts a grapheme in half", () => {
  assert.equal(truncateArabic("مرحبا بالعالم", 20), "مرحبا بالعالم");
  assert.equal(truncateArabic("السَّلَامُ عَلَيْكُمْ", 5), "السَّلَ…");
  assert.equal(truncateArabic("😀😀😀😀😀", 3), "😀😀…");
  assert.equal(truncateArabic("مرحبا بالعالم الكبير", 12, { wordBoundary: true }), "مرحبا…");
  assert.equal(truncateArabic("مرحبا", 3, { ellipsis: ".." }), "م..");
  assert.throws(() => truncateArabic("مرحبا", 0), TypeError);
});

test("sortArabic sorts by Arabic collation without mutating", () => {
  const input = ["موسى", "أحمد", "بدر"];
  const sorted = sortArabic(input);
  assert.deepEqual(input, ["موسى", "أحمد", "بدر"]);
  assert.equal(sorted[0], "أحمد");
  assert.ok(compareArabic("أحمد", "بدر") < 0);
  assert.throws(() => sortArabic(["أحمد", 1]), TypeError);
});

test("empty and null-ish inputs behave predictably", () => {
  assert.equal(normalizeArabic(""), "");
  assert.equal(normalizeArabic("   "), "");
  assert.deepEqual(findArabicMatches("", "مرحبا"), []);
  assert.deepEqual(findArabicMatches("مرحبا", ""), []);
  assert.throws(() => normalizeArabic(null), TypeError);
  assert.throws(() => normalizeArabic(undefined), TypeError);
  assert.throws(() => slugifyArabic(42), TypeError);
});

test("CommonJS build exposes the same API as ESM", () => {
  const require = createRequire(import.meta.url);
  const cjs = require("../src/index.cjs");
  const esmKeys = Object.keys(esm).filter((key) => key !== "default").sort();
  const cjsKeys = Object.keys(cjs).filter((key) => key !== "default").sort();
  assert.deepEqual(cjsKeys, esmKeys);
  assert.equal(cjs.normalizeArabic("الإدارة"), esm.normalizeArabic("الإدارة"));
  assert.equal(cjs.default, cjs);
});

test("CLI version, ordinal, and clean errors", () => {
  const cli = fileURLToPath(new URL("../bin/arabic-text-kit.js", import.meta.url));
  assert.equal(execFileSync("node", [cli, "--version"], { encoding: "utf8" }).trim(), JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version);
  assert.equal(
    execFileSync("node", [cli, "ordinal", "25"], { encoding: "utf8" }).trim(),
    "الخامس والعشرون",
  );
  const bad = spawnSync("node", [cli, "tafqeet", "abc"], { encoding: "utf8" });
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /not an integer/);
  const badPhone = spawnSync("node", [cli, "phone", "123"], { encoding: "utf8" });
  assert.equal(badPhone.status, 1);
  const unknown = spawnSync("node", [cli, "nope", "x"], { encoding: "utf8" });
  assert.equal(unknown.status, 1);
  assert.match(unknown.stderr, /Unknown command/);
});
