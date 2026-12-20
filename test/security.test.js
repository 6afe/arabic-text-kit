import { test } from "node:test";
import assert from "node:assert/strict";
import { arabicSimilarity } from "../src/index.js";

test("arabicSimilarity refuses document-sized inputs (O(n*m) guard)", () => {
  assert.throws(
    () => arabicSimilarity("ا".repeat(20000), "ب".repeat(20000)),
    /at most 10000/);
  assert.equal(arabicSimilarity("كتاب", "كتاب"), 1);
});
