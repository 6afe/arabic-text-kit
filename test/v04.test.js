import { test } from "node:test";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  transliterateArabic,
  arabicOrdinal,
  pluralizeArabic,
  formatArabicCompact,
  formatArabicRelativeTime,
  normalizeSaudiPhone,
} from "../src/index.js";

test("transliterateArabic converts words and preserves punctuation", () => {
  assert.equal(transliterateArabic("مرحبا بالعالم!"), "mrhba balaalm!");
});

test("transliterateArabic doubles shadda consonants", () => {
  assert.equal(transliterateArabic("محمّد"), "mhmmd");
});

test("transliterateArabic converts Arabic digits", () => {
  assert.equal(transliterateArabic("عام ٢٠٢٦"), "aam 2026");
});

test("arabicOrdinal masculine and feminine", () => {
  assert.equal(arabicOrdinal(1), "الأول");
  assert.equal(arabicOrdinal(3, "f"), "الثالثة");
  assert.equal(arabicOrdinal(20), "العشرون");
  assert.equal(arabicOrdinal(25), "الخامس والعشرون");
});

test("arabicOrdinal rejects invalid input", () => {
  assert.throws(() => arabicOrdinal(0), TypeError);
});

const book = {
  zero: "كتاب", one: "كتاب", two: "كتابان",
  few: "كتب", many: "كتابًا", other: "كتاب",
};

test("pluralizeArabic handles category boundaries and falls back to other for missing zero", () => {
  const forms = {
    one: "كتاب واحد", two: "كتابان", few: "كتب", many: "كتابًا", other: "كتاب",
  };
  for (const [count, expected] of [
    [0, "كتاب"],
    [1, "كتاب واحد"],
    [2, "كتابان"],
    [3, "كتب"],
    [10, "كتب"],
    [11, "كتابًا"],
    [99, "كتابًا"],
    [100, "كتاب"],
  ]) {
    assert.equal(pluralizeArabic(count, forms, { withNumber: false }), expected, `count: ${count}`);
  }
  assert.equal(pluralizeArabic(2, forms), "2 كتابان");
  assert.equal(pluralizeArabic(11, forms, { arabicDigits: true }), "١١ كتابًا");
});

test("pluralizeArabic picks few for 3-10", () => {
  assert.equal(pluralizeArabic(5, book), "5 كتب");
});

test("pluralizeArabic picks many for 11-99", () => {
  assert.equal(pluralizeArabic(25, book), "25 كتابًا");
});

test("pluralizeArabic picks other for 100+", () => {
  assert.equal(pluralizeArabic(100, book), "100 كتاب");
  assert.equal(pluralizeArabic(103, book), "103 كتب");
});

test("pluralizeArabic supports Arabic digits and bare forms", () => {
  assert.equal(pluralizeArabic(5, book, { arabicDigits: true }), "٥ كتب");
  assert.equal(pluralizeArabic(2, book, { withNumber: false }), "كتابان");
});

test("formatArabicCompact compacts thousands", () => {
  assert.match(formatArabicCompact(12500), /ألف/);
});

test("formatArabicRelativeTime describes past hours in Arabic", () => {
  const now = new Date("2026-12-16T12:00:00Z");
  const twoHoursAgo = new Date("2026-12-16T10:00:00Z");
  assert.match(formatArabicRelativeTime(twoHoursAgo, { now }), /ساعت/);
});

test("formatArabicRelativeTime describes future days", () => {
  const now = new Date("2026-12-16T12:00:00Z");
  const inThreeDays = new Date("2026-12-19T12:00:00Z");
  assert.match(formatArabicRelativeTime(inThreeDays, { now }), /أيام|يوم/);
});

test("normalizeSaudiPhone accepts local format", () => {
  assert.equal(normalizeSaudiPhone("0551234567"), "+966551234567");
});

test("normalizeSaudiPhone accepts Arabic digits and 00966", () => {
  assert.equal(normalizeSaudiPhone("٠٠٩٦٦٥٥١٢٣٤٥٦٧"), "+966551234567");
});

test("normalizeSaudiPhone rejects non-mobile numbers", () => {
  assert.equal(normalizeSaudiPhone("0112345678"), null);
  assert.equal(normalizeSaudiPhone("123"), null);
});

test("CLI normalize and tafqeet work", () => {
  const cli = fileURLToPath(new URL("../bin/arabic-text-kit.js", import.meta.url));
  assert.equal(
    execFileSync("node", [cli, "normalize", "الإدارة"], { encoding: "utf8" }).trim(),
    "الاداره",
  );
  assert.equal(
    execFileSync("node", [cli, "tafqeet", "1250"], { encoding: "utf8" }).trim(),
    "ألف ومئتان وخمسون ريالًا",
  );
});
