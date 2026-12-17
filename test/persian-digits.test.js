import test from "node:test";
import assert from "node:assert/strict";
import { toPersianDigits, toWesternDigits } from "../src/index.js";

test("toPersianDigits converts 0-9 to Eastern Arabic digits", () => {
  assert.equal(toPersianDigits("0123456789"), "۰۱۲۳۴۵۶۷۸۹");
  assert.equal(toPersianDigits("سال 2026"), "سال ۲۰۲۶");
  assert.equal(toWesternDigits(toPersianDigits("2026")), "2026");
});
