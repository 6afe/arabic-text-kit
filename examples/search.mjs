// Variant-insensitive Arabic search — run: node examples/search.mjs
// In your own project: import { ... } from "@6afe/bayan";
import {
  arabicContains,
  findArabicMatches,
  highlightArabicMatches,
  fuzzyArabicSearch,
  normalizeForSearch,
} from "../src/index.js";

const articles = [
  "الإدارة الحديثة في الشركات",
  "المدرسة الكبيرة تفتح أبوابها",
  "أحمد ذهب إلى المكتبة",
];

// Users type الاداره / احمد — they should still find الإدارة / أحمد.
for (const query of ["الاداره", "احمد", "المدرسه"]) {
  const hits = articles.filter((title) => arabicContains(title, query));
  console.log(`بحث «${query}» ←`, hits);
}

// Highlight the match in the ORIGINAL text (spelling preserved, HTML escaped).
console.log(highlightArabicMatches(articles[0], "الادارة"));
// <mark>الإدارة</mark> الحديثة في الشركات
console.log(findArabicMatches(articles[0], "الادارة"));
// [{ start: 0, end: 7, text: "الإدارة" }]

// Index once, normalize every query the same way:
const index = articles.map((title) => normalizeForSearch(title));
console.log(index[0].includes(normalizeForSearch("الاداره"))); // true

// Fuzzy ranking for near-miss titles:
console.log(fuzzyArabicSearch("المدرسة الكبيره", articles, { threshold: 0.5 }));
