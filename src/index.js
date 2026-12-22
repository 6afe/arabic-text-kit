/**
 * Bayān (بيان) — formerly arabic-text-kit
 * Small, dependency-free utilities for working with Arabic text in
 * JavaScript and TypeScript applications: search normalization,
 * diacritic removal, digit conversion, direction detection and slugs.
 */

// Harakat/tashkeel plus Quranic annotation marks (U+0610-061A, U+06D6-06ED,
// U+08D3-08FF). Tatweel (U+0640) is handled separately.
const DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED\u08D3-\u08E1\u08E3-\u08FF]/g;
const TATWEEL = /\u0640/g;
const ARABIC_LETTER = /[\u0621-\u064A\u066E-\u06D3\u06FA-\u06FC\u06FF]/g;
const ANY_LETTER = /\p{L}/gu;

const TRANSLITERATION = {
  "ا": "a", "أ": "a", "إ": "i", "آ": "a", "ب": "b", "ت": "t", "ث": "th",
  "ج": "j", "ح": "h", "خ": "kh", "د": "d", "ذ": "dh", "ر": "r", "ز": "z",
  "س": "s", "ش": "sh", "ص": "s", "ض": "d", "ط": "t", "ظ": "z", "ع": "a",
  "غ": "gh", "ف": "f", "ق": "q", "ك": "k", "ل": "l", "م": "m", "ن": "n",
  "ه": "h", "ة": "h", "و": "w", "ؤ": "w", "ي": "y", "ى": "a", "ئ": "y",
  "ء": "", "لا": "la",
};

// Persian/Urdu keyboard letters folded to their closest Arabic equivalents.
const EXTENDED_LETTERS = {
  "ک": "ك", "ی": "ي", "ے": "ي", "ھ": "ه", "ہ": "ه", "ۃ": "ه",
  "گ": "ك", "چ": "ج", "پ": "ب", "ڤ": "ف", "ژ": "ز",
  "ڭ": "ك", "ݢ": "ك", "ڨ": "ق", "ۏ": "و",
  "ٹ": "ت", "ڈ": "د", "ڑ": "ر", "ں": "ن",
};
const EXTENDED_LETTER_RE = new RegExp(`[${Object.keys(EXTENDED_LETTERS).join("")}]`, "g");

function assertString(value, name = "text") {
  if (typeof value !== "string") {
    throw new TypeError(`${name} must be a string`);
  }
  return value;
}

/** Remove Arabic vowel marks (tashkeel / harakat). */
export function stripDiacritics(text) {
  return assertString(text).replace(DIACRITICS, "");
}

/** Remove tatweel / kashida stretching characters (ـ). */
export function stripTatweel(text) {
  return assertString(text).replace(TATWEEL, "");
}

/** Convert Arabic-Indic (٠١٢٣) and Eastern Arabic (۰۱۲۳) digits to 0-9. */
export function toWesternDigits(text) {
  return assertString(text)
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

/** Convert Western digits 0-9 to Arabic-Indic digits ٠-٩. */
export function toArabicDigits(text) {
  return assertString(text).replace(/[0-9]/g, (d) =>
    String.fromCharCode(0x0660 + Number(d)),
  );
}

/** Convert Western digits 0-9 to Eastern Arabic (Persian/Urdu) digits ۰-۹. */
export function toPersianDigits(text) {
  return assertString(text).replace(/[0-9]/g, (d) =>
    String.fromCharCode(0x06f0 + Number(d)),
  );
}

/**
 * Normalize Arabic text so that visually equivalent spellings compare equal.
 * Useful before indexing, searching, deduplication or matching user input.
 * Presentation forms (ﷲ, ﻻ) are decomposed via NFKC first.
 *
 * @param {string} text
 * @param {object} [options]
 * @param {boolean} [options.tehMarbuta=true]      ة -> ه
 * @param {boolean} [options.alefMaksura=true]     ى -> ي
 * @param {boolean} [options.hamza=true]           ؤ -> و, ئ -> ي
 * @param {boolean} [options.extendedLetters=true] fold Persian/Urdu letters (ک ی گ…)
 * @param {boolean} [options.digits=true]          ٠١٢ -> 012
 * @param {boolean} [options.lowercase=true]       lowercase Latin letters
 */
export function normalizeArabic(text, options = {}) {
  const {
    tehMarbuta = true,
    alefMaksura = true,
    hamza = true,
    extendedLetters = true,
    digits = true,
    lowercase = true,
  } = options;

  let result = stripTatweel(stripDiacritics(assertString(text).normalize("NFKC")))
    .replace(/[إأآٱ]/g, "ا");

  if (extendedLetters) result = foldExtendedLetters(result);
  if (tehMarbuta) result = result.replace(/ة/g, "ه");
  if (alefMaksura) result = result.replace(/ى/g, "ي");
  if (hamza) result = result.replace(/ؤ/g, "و").replace(/ئ/g, "ي");
  if (digits) result = toWesternDigits(result);
  if (lowercase) result = result.toLowerCase();

  return result.replace(/\s+/g, " ").trim();
}

/** Alias that reads naturally at search-indexing call sites. */
export const normalizeForSearch = normalizeArabic;

/** True when the text contains at least one Arabic letter. */
export function containsArabic(text) {
  ARABIC_LETTER.lastIndex = 0;
  return ARABIC_LETTER.test(assertString(text));
}

/** Fraction (0-1) of letters in the text that are Arabic. */
export function arabicRatio(text) {
  const value = assertString(text);
  const letters = value.match(ANY_LETTER) ?? [];
  if (letters.length === 0) return 0;
  const arabic = value.match(ARABIC_LETTER) ?? [];
  return arabic.length / letters.length;
}

/**
 * Suggested text direction: "rtl" when Arabic letters are the majority
 * of letters, otherwise "ltr".
 */
export function detectDirection(text) {
  return arabicRatio(text) > 0.5 ? "rtl" : "ltr";
}

/**
 * Build a URL-safe Latin slug from Arabic (or mixed) text.
 * Persian/Urdu letters are folded first, so گل -> "kl", not "-l".
 * Example: slugifyArabic("مرحبا بالعالم ٢٠٢٦") -> "mrhba-balaalm-2026"
 *
 * @param {string} text
 * @param {object} [options]
 * @param {string} [options.separator="-"] single character between words
 * @param {number} [options.maxLength]     cap slug length, cut at a word boundary when possible
 */
export function slugifyArabic(text, options = {}) {
  const { separator = "-", maxLength } = options;
  if (typeof separator !== "string" || separator.length > 1) {
    throw new TypeError("separator must be a single character");
  }
  if (maxLength !== undefined && (!Number.isInteger(maxLength) || maxLength < 1)) {
    throw new TypeError("maxLength must be a positive integer");
  }
  const normalized = foldExtendedLetters(
    toWesternDigits(stripTatweel(stripDiacritics(assertString(text).normalize("NFKC")))),
  )
    .toLowerCase()
    .replace(/لا/g, TRANSLITERATION["لا"]);

  let slug = "";
  for (const char of normalized) {
    if (char in TRANSLITERATION) slug += TRANSLITERATION[char];
    else if (/[a-z0-9]/.test(char)) slug += char;
    else slug += "-";
  }
  slug = slug.replace(/-+/g, "-").replace(/^-|-$/g, "");
  if (maxLength !== undefined && slug.length > maxLength) {
    slug = slug.slice(0, maxLength);
    const boundary = slug.lastIndexOf("-");
    if (boundary > 0) slug = slug.slice(0, boundary);
    slug = slug.replace(/-$/g, "");
  }
  return separator === "-" ? slug : slug.replace(/-/g, separator);
}

/**
 * Split text into words, ignoring punctuation and extra whitespace.
 * Diacritics stay attached to their word: words("السَّلَام") -> ["السَّلَام"].
 */
export function words(text) {
  return (assertString(text).match(/[\p{L}\p{N}\p{M}]+/gu) ?? [])
    .map((word) => word.replace(/^\p{M}+/u, ""))
    .filter((word) => /[\p{L}\p{N}]/u.test(word));
}

/** True when two texts are equal after Arabic normalization. */
export function arabicEquals(a, b) {
  return normalizeArabic(assertString(a, "a")) === normalizeArabic(assertString(b, "b"));
}

function normalizeWithIndexMap(text) {
  let normalized = "";
  const indexMap = []; // normalized index -> original index
  const lengthMap = []; // normalized index -> original char length
  let pendingSpace = -1;

  for (let i = 0; i < text.length; ) {
    const char = String.fromCodePoint(text.codePointAt(i));
    const next = i + char.length;

    if (DIACRITICS.test(char) || TATWEEL.test(char)) {
      DIACRITICS.lastIndex = 0;
      TATWEEL.lastIndex = 0;
      i = next;
      continue;
    }
    DIACRITICS.lastIndex = 0;
    TATWEEL.lastIndex = 0;

    if (/\s/.test(char)) {
      if (normalized.length > 0 && pendingSpace === -1) pendingSpace = i;
      i = next;
      continue;
    }
    if (pendingSpace !== -1) {
      normalized += " ";
      indexMap.push(pendingSpace);
      lengthMap.push(1);
      pendingSpace = -1;
    }

    let mapped = (EXTENDED_LETTERS[char] ?? char)
      .normalize("NFKC")
      .replace(/[إأآٱ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي");
    mapped = toWesternDigits(mapped).toLowerCase();
    for (const out of mapped) {
      normalized += out;
      // One entry per UTF-16 code unit, so indexMap stays aligned with
      // String.indexOf offsets even after emoji / surrogate pairs.
      for (let k = 0; k < out.length; k++) {
        indexMap.push(i);
        lengthMap.push(char.length);
      }
    }
    i = next;
  }
  return { normalized, indexMap, lengthMap };
}

/**
 * Find every occurrence of `query` in `text`, ignoring Arabic spelling
 * variants and diacritics, and return ranges in the ORIGINAL text —
 * ready for search highlighting.
 *
 * @returns {{start:number,end:number,text:string}[]}
 */
export function findArabicMatches(text, query) {
  const haystack = assertString(text);
  const needle = normalizeArabicExtended(assertString(query, "query"));
  if (!needle) return [];
  const { normalized, indexMap, lengthMap } = normalizeWithIndexMap(haystack);

  const matches = [];
  let from = 0;
  for (;;) {
    const at = normalized.indexOf(needle, from);
    if (at === -1) break;
    const last = at + needle.length - 1;
    const start = indexMap[at];
    const end = indexMap[last] + lengthMap[last];
    // NFKC can expand one ligature across multiple normalized matches.
    const previous = matches[matches.length - 1];
    if (previous && start < previous.end) {
      previous.end = end;
      previous.text = haystack.slice(previous.start, end);
    } else {
      matches.push({ start, end, text: haystack.slice(start, end) });
    }
    from = at + needle.length;
  }
  return matches;
}

/** True when `text` contains `query`, ignoring Arabic spelling variants. */
export function arabicContains(text, query) {
  return findArabicMatches(text, query).length > 0;
}

/**
 * Wrap every variant-insensitive match of `query` in `text`, ready for
 * search-result highlighting. HTML in the original text is escaped by
 * default, so the result is safe to inject as HTML.
 *
 * @param {object} [options]
 * @param {string} [options.open="<mark>"]
 * @param {string} [options.close="</mark>"]
 * @param {boolean} [options.escapeHtml=true]
 */
export function highlightArabicMatches(text, query, options = {}) {
  const { open = "<mark>", close = "</mark>", escapeHtml = true } = options;
  const value = assertString(text);
  const escape = (part) =>
    escapeHtml
      ? part.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;").replace(/'/g, "&#39;")
      : part;
  let result = "";
  let cursor = 0;
  for (const { start, end } of findArabicMatches(value, query)) {
    result += escape(value.slice(cursor, start)) + open + escape(value.slice(start, end)) + close;
    cursor = end;
  }
  return result + escape(value.slice(cursor));
}

/** Wrap text in a left-to-right isolate, safe inside RTL paragraphs. */
export function ltrIsolate(text) {
  return `\u2066${assertString(text)}\u2069`;
}

/** Wrap text in a right-to-left isolate, safe inside LTR paragraphs. */
export function rtlIsolate(text) {
  return `\u2067${assertString(text)}\u2069`;
}

/** Remove bidi control characters (marks, embeddings, overrides, isolates). */
export function stripBidiControls(text) {
  return assertString(text).replace(/[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, "");
}

/**
 * Parse an integer written with any mix of Western, Arabic-Indic or
 * Eastern Arabic digits. Returns null when the text is not an integer.
 */
export function parseArabicInt(text) {
  const cleaned = toWesternDigits(assertString(text))
    .replace(/[\s\u066C,]/g, "")
    .trim();
  if (!/^[+-]?\d+$/.test(cleaned)) return null;
  const value = Number.parseInt(cleaned, 10);
  // Refuse silently imprecise results for very long digit strings.
  return Number.isSafeInteger(value) ? value : null;
}

/**
 * Parse a number written with any mix of Western, Arabic-Indic or Eastern
 * Arabic digits, with ٫ (or .) as the decimal separator and ٬ / commas as
 * thousands separators. Returns null when the text is not a number.
 * Example: parseArabicNumber("١٬٢٣٤٫٥") -> 1234.5
 */
export function parseArabicNumber(text) {
  const cleaned = toWesternDigits(assertString(text))
    .replace(/[\s\u066C,]/g, "")
    .replace(/\u066B/g, ".")
    .trim();
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(cleaned)) return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
}

/** Format a number with Arabic-Indic digits, e.g. 2026 -> "٢٬٠٢٦". */
export function formatArabicNumber(value, locale = "ar-EG") {
  if ((typeof value !== "number" && typeof value !== "bigint") || Number.isNaN(value)) {
    throw new TypeError("value must be a number");
  }
  return new Intl.NumberFormat(locale).format(value);
}

/**
 * Format a date in the Hijri (Islamic) calendar.
 * Example: formatHijri(new Date("2026-12-16")) -> "٦ رجب ١٤٤٨ هـ" (locale-dependent)
 */
export function formatHijri(date, locale = "ar-SA") {
  const value = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(value.getTime())) {
    throw new TypeError("date must be a valid Date or date string");
  }
  return new Intl.DateTimeFormat(`${locale}-u-ca-islamic`, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(value);
}

const HIJRI_CALENDARS = ["islamic-umalqura", "islamic-civil", "islamic"];
const hijriFormatters = new Map();
function hijriParts(utcMs, calendar) {
  let formatter = hijriFormatters.get(calendar);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(`en-u-ca-${calendar}-nu-latn`, {
      day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC",
    });
    hijriFormatters.set(calendar, formatter);
  }
  const out = {};
  for (const part of formatter.formatToParts(utcMs)) {
    if (part.type === "year" || part.type === "month" || part.type === "day") {
      out[part.type] = Number(part.value);
    }
  }
  return out;
}
function hijriCalendarOption(options) {
  const calendar = options?.calendar ?? "islamic-umalqura";
  if (!HIJRI_CALENDARS.includes(calendar)) {
    throw new TypeError(`calendar must be one of: ${HIJRI_CALENDARS.join(", ")}`);
  }
  return calendar;
}

/**
 * Convert a Gregorian Date to a Hijri date { year, month, day } (month 1-12).
 * Uses the Umm al-Qura calendar (Saudi Arabia) by default; pass
 * { calendar: "islamic-civil" } for the tabular calendar. The Gregorian day is
 * read in UTC. Results can differ by a day from a local moon sighting.
 */
export function gregorianToHijri(date, options) {
  const calendar = hijriCalendarOption(options);
  const value = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(value.getTime())) {
    throw new TypeError("date must be a valid Date or date string");
  }
  return hijriParts(value.getTime(), calendar);
}

/**
 * Convert a Hijri date to a Gregorian Date (UTC midnight). Complements
 * formatHijri, so apps can accept Hijri input and store a standard Date.
 * Throws RangeError for impossible dates (month 13, day 30 in a 29-day month)
 * or years the runtime's calendar tables do not cover (Umm al-Qura: ~1300-1600).
 * Example: hijriToGregorian(1448, 7, 8) -> 2026-12-17 (UTC midnight)
 */
export function hijriToGregorian(year, month, day, options) {
  const calendar = hijriCalendarOption(options);
  for (const [name, n] of [["year", year], ["month", month], ["day", day]]) {
    if (!Number.isInteger(n) || n < 1) {
      throw new TypeError(`${name} must be a positive integer`);
    }
  }
  if (month > 12 || day > 30) {
    throw new RangeError("Invalid Hijri date");
  }
  const target = (year * 12 + month) * 31 + day;
  const key = (ms) => {
    const p = hijriParts(ms, calendar);
    return (p.year * 12 + p.month) * 31 + p.day;
  };
  const DAY = 86400000;
  let lo = Math.floor(Date.UTC(1700, 0, 1) / DAY);
  let hi = Math.floor(Date.UTC(2400, 0, 1) / DAY);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (key(mid * DAY) < target) lo = mid + 1;
    else hi = mid;
  }
  if (key(lo * DAY) !== target) {
    throw new RangeError("Invalid or unsupported Hijri date");
  }
  return new Date(lo * DAY);
}

/**
 * Fold Persian/Urdu keyboard letters (ک ی گ چ پ …) to their closest
 * Arabic equivalents. These sneak into Arabic text from Persian/Urdu
 * keyboards and silently break search and matching.
 */
export function foldExtendedLetters(text) {
  return assertString(text).replace(EXTENDED_LETTER_RE, (c) => EXTENDED_LETTERS[c] ?? c);
}

/**
 * Alias of normalizeArabic kept for readability: since 1.0.0,
 * normalizeArabic folds Persian/Urdu letters by default.
 */
export function normalizeArabicExtended(text, options = {}) {
  return normalizeArabic(foldExtendedLetters(assertString(text)), options);
}

/**
 * Clean up Arabic user input: strip bidi/control characters and tatweel,
 * collapse repeated whitespace, and fix spacing around Arabic punctuation
 * (، ؛ ؟) and Latin punctuation.
 */
export function sanitizeArabicInput(text) {
  return stripTatweel(stripBidiControls(assertString(text)))
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+([،؛؟.!:])/g, "$1")
    .replace(/([،؛؟])(?=\S)/g, "$1 ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Estimate reading time for Arabic text. Diacritics and tatweel do not
 * count as words. Returns { words, minutes, seconds } where minutes is
 * rounded up to at least 1 for non-empty text.
 */
export function estimateArabicReadingTime(text, wordsPerMinute = 180) {
  if (!(wordsPerMinute > 0)) throw new TypeError("wordsPerMinute must be positive");
  const count = words(stripTatweel(stripDiacritics(assertString(text)))).length;
  const exactMinutes = count / wordsPerMinute;
  return {
    words: count,
    minutes: count === 0 ? 0 : Math.max(1, Math.ceil(exactMinutes)),
    seconds: Math.round(exactMinutes * 60),
  };
}

function levenshtein(a, b) {
  // Two-row dynamic programming: O(min) memory instead of a full matrix,
  // so long texts do not allocate a.length * b.length cells.
  if (a.length < b.length) [a, b] = [b, a];
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  let current = new Array(b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    current[0] = i;
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    [previous, current] = [current, previous];
  }
  return previous[b.length];
}

function normalizedSimilarity(left, right) {
  if (!left && !right) return 1;
  if (!left || !right) return 0;
  // Levenshtein is O(n*m): two 50k-char texts would take ~30s. Names and
  // UI strings are the intended input; refuse document-sized pairs.
  if (left.length > 10000 || right.length > 10000) {
    throw new RangeError("similarity inputs must be at most 10000 characters each");
  }
  return 1 - levenshtein(left, right) / Math.max(left.length, right.length);
}

/**
 * Similarity (0-1) between two texts after Arabic normalization, so
 * أ/ا and ة/ه differences cost nothing. 1 means identical after folding.
 */
export function arabicSimilarity(a, b) {
  return normalizedSimilarity(
    normalizeArabicExtended(assertString(a, "a")),
    normalizeArabicExtended(assertString(b, "b")),
  );
}

/**
 * Fuzzy-search a list of strings with Arabic-aware similarity.
 * Returns [{ item, score }] sorted best-first, at or above `threshold`.
 */
export function fuzzyArabicSearch(query, items, options = {}) {
  const { threshold = 0.6, limit = 10 } = options;
  if (!Array.isArray(items)) throw new TypeError("items must be an array of strings");
  if (!(threshold >= 0 && threshold <= 1)) {
    throw new TypeError("threshold must be between 0 and 1");
  }
  if (!Number.isInteger(limit) || limit < 0) {
    throw new TypeError("limit must be a non-negative integer");
  }
  const needle = normalizeArabicExtended(assertString(query, "query"));
  const results = [];
  for (let index = 0; index < items.length; index++) {
    const item = items[index];
    if (typeof item !== "string") {
      throw new TypeError(`items[${index}] must be a string`);
    }
    const candidate = normalizeArabicExtended(item);
    // Length alone caps the achievable score; skip hopeless comparisons.
    const maxLength = Math.max(needle.length, candidate.length);
    if (maxLength > 0 && 1 - Math.abs(needle.length - candidate.length) / maxLength < threshold) {
      continue;
    }
    const score = normalizedSimilarity(needle, candidate);
    if (score >= threshold) results.push({ item, score });
  }
  return results.sort((x, y) => y.score - x.score).slice(0, limit);
}

const ONES = ["", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة"];
const TEENS = ["عشرة", "أحد عشر", "اثنا عشر", "ثلاثة عشر", "أربعة عشر", "خمسة عشر", "ستة عشر", "سبعة عشر", "ثمانية عشر", "تسعة عشر"];
const TENS = ["", "", "عشرون", "ثلاثون", "أربعون", "خمسون", "ستون", "سبعون", "ثمانون", "تسعون"];
const HUNDREDS = ["", "مئة", "مئتان", "ثلاثمئة", "أربعمئة", "خمسمئة", "ستمئة", "سبعمئة", "ثمانمئة", "تسعمئة"];
const SCALES = [
  { value: 1_000_000_000, one: "مليار", two: "ملياران", few: "مليارات", many: "مليارًا" },
  { value: 1_000_000, one: "مليون", two: "مليونان", few: "ملايين", many: "مليونًا" },
  { value: 1_000, one: "ألف", two: "ألفان", few: "آلاف", many: "ألفًا" },
];

function underThousand(n) {
  const parts = [];
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  if (hundreds) parts.push(HUNDREDS[hundreds]);
  if (rest >= 10 && rest <= 19) {
    parts.push(TEENS[rest - 10]);
  } else {
    const ones = rest % 10;
    const tens = Math.floor(rest / 10);
    if (ones && tens) parts.push(`${ONES[ones]} و${TENS[tens]}`);
    else if (ones) parts.push(ONES[ones]);
    else if (tens) parts.push(TENS[tens]);
  }
  return parts.join(" و");
}

function scaleWords(count, scale) {
  if (count === 200) return `مئتا ${scale.one}`;
  if (count === 1) return scale.one;
  if (count === 2) return scale.two;
  if (count >= 3 && count <= 10) return `${underThousand(count)} ${scale.few}`;
  if (count >= 100) return `${underThousand(count)} ${scale.one}`;
  return `${underThousand(count)} ${scale.many}`;
}

/**
 * Convert an integer to Arabic words (tafqeet / تفقيط), as used on
 * invoices and cheques. Example: 1250 -> "ألف ومئتان وخمسون".
 * Supports integers with absolute value below one trillion.
 */
export function numberToArabicWords(value) {
  if (!Number.isInteger(value)) throw new TypeError("value must be an integer");
  if (Math.abs(value) >= 1_000_000_000_000) throw new RangeError("value is too large");
  if (value === 0) return "صفر";
  if (value < 0) return `سالب ${numberToArabicWords(-value)}`;

  const parts = [];
  let remaining = value;
  for (const scale of SCALES) {
    const count = Math.floor(remaining / scale.value);
    if (count) {
      parts.push(scaleWords(count, scale));
      remaining %= scale.value;
    }
  }
  if (remaining) parts.push(underThousand(remaining));
  return parts.join(" و");
}

/**
 * Tafqeet with a currency label, e.g.
 * tafqeet(1250) -> "ألف ومئتان وخمسون ريالًا"
 */
export function tafqeet(value, currency = "ريالًا") {
  return `${numberToArabicWords(value)} ${currency}`;
}


/**
 * Transliterate Arabic text to Latin letters, preserving spaces and
 * punctuation. Shadda (ّ) doubles the previous consonant.
 * Example: transliterateArabic("محمّد") -> "mhmmd"
 */
export function transliterateArabic(text) {
  const value = stripTatweel(assertString(text));
  let result = "";
  for (const char of value) {
    if (char === "\u0651") {
      const last = result.match(/[a-z]+$/)?.[0] ?? "";
      result += last.slice(-2) === "sh" || last.slice(-2) === "kh" ||
        last.slice(-2) === "th" || last.slice(-2) === "dh" ||
        last.slice(-2) === "gh"
        ? last.slice(-2)
        : last.slice(-1);
    } else if (DIACRITICS.test(char)) {
      DIACRITICS.lastIndex = 0;
    } else if (char in TRANSLITERATION) {
      result += TRANSLITERATION[char];
    } else {
      result += toWesternDigits(char);
    }
    DIACRITICS.lastIndex = 0;
  }
  return result;
}

const ORDINALS_M = ["", "الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر", "الحادي عشر", "الثاني عشر", "الثالث عشر", "الرابع عشر", "الخامس عشر", "السادس عشر", "السابع عشر", "الثامن عشر", "التاسع عشر", "العشرون"];
const ORDINALS_F = ["", "الأولى", "الثانية", "الثالثة", "الرابعة", "الخامسة", "السادسة", "السابعة", "الثامنة", "التاسعة", "العاشرة", "الحادية عشرة", "الثانية عشرة", "الثالثة عشرة", "الرابعة عشرة", "الخامسة عشرة", "السادسة عشرة", "السابعة عشرة", "الثامنة عشرة", "التاسعة عشرة", "العشرون"];
const ORDINAL_ONES_M = ["", "الحادي", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع"];
const ORDINAL_ONES_F = ["", "الحادية", "الثانية", "الثالثة", "الرابعة", "الخامسة", "السادسة", "السابعة", "الثامنة", "التاسعة"];
const ORDINAL_TENS = ["", "", "العشرون", "الثلاثون", "الأربعون", "الخمسون", "الستون", "السبعون", "الثمانون", "التسعون"];

/**
 * Arabic ordinal word for 1-100, masculine by default.
 * Example: arabicOrdinal(3) -> "الثالث", arabicOrdinal(3, "f") -> "الثالثة",
 * arabicOrdinal(25) -> "الخامس والعشرون", arabicOrdinal(100) -> "المئة".
 * Larger numbers fall back to the numeral itself.
 */
export function arabicOrdinal(value, gender = "m") {
  if (!Number.isInteger(value) || value < 1) {
    throw new TypeError("value must be a positive integer");
  }
  if (gender !== "m" && gender !== "f") {
    throw new TypeError('gender must be "m" or "f"');
  }
  if (value <= 20) return (gender === "f" ? ORDINALS_F : ORDINALS_M)[value];
  if (value === 100) return "المئة";
  if (value > 100) return String(value);
  const ones = value % 10;
  const tens = Math.floor(value / 10);
  if (ones === 0) return ORDINAL_TENS[tens];
  const one = (gender === "f" ? ORDINAL_ONES_F : ORDINAL_ONES_M)[ones];
  return `${one} و${ORDINAL_TENS[tens]}`;
}

/**
 * Pick the correct Arabic plural form for a count, following the
 * zero/one/two/few (3-10)/many (11-99)/other (100+) categories.
 * Example: pluralizeArabic(5, {few:"كتب", many:"كتابًا", other:"كتاب"})
 *          -> "5 كتب"
 */
export function pluralizeArabic(count, forms, options = {}) {
  if (typeof count !== "number" || !Number.isFinite(count)) {
    throw new TypeError("count must be a finite number");
  }
  if (!forms || typeof forms !== "object") {
    throw new TypeError("forms must be an object");
  }
  // CLDR Arabic categories via the platform: zero/one/two/few/many/other,
  // including correct handling of decimals (1.5 -> other) and 102 -> other.
  const category = new Intl.PluralRules("ar").select(count);
  const form = forms[category] ?? forms.other ?? forms.many ?? forms.few;
  if (typeof form !== "string") {
    throw new TypeError(`forms.${category} (or forms.other) is required`);
  }
  if (options.withNumber === false) return form;
  const number = options.arabicDigits
    ? toArabicDigits(String(count)).replace(".", "٫")
    : String(count);
  return `${number} ${form}`;
}

/** Compact Arabic number, e.g. 12500 -> "١٢٫٥ ألف" (locale-dependent). */
export function formatArabicCompact(value, locale = "ar-EG") {
  if ((typeof value !== "number" && typeof value !== "bigint") || Number.isNaN(value)) {
    throw new TypeError("value must be a number");
  }
  return new Intl.NumberFormat(locale, {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

/**
 * Arabic relative time, e.g. "قبل ساعتين" / "بعد ٣ أيام".
 * Accepts a Date or date string; `now` can be injected for testing.
 */
export function formatArabicRelativeTime(date, options = {}) {
  const { locale = "ar", now = new Date() } = options;
  const value = date instanceof Date ? date : new Date(date);
  const reference = now instanceof Date ? now : new Date(now);
  if (Number.isNaN(value.getTime()) || Number.isNaN(reference.getTime())) {
    throw new TypeError("date and now must be valid dates");
  }
  const seconds = Math.round((value.getTime() - reference.getTime()) / 1000);
  const units = [
    ["year", 31_536_000], ["month", 2_592_000], ["week", 604_800],
    ["day", 86_400], ["hour", 3_600], ["minute", 60], ["second", 1],
  ];
  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  for (let i = 0; i < units.length; i++) {
    const [unit, size] = units[i];
    const amount = Math.round(seconds / size);
    const isLast = i === units.length - 1;
    // Promote when rounding would overflow the unit ("60 دقيقة" -> "ساعة").
    const overflows = i > 0 && Math.abs(amount) * size >= units[i - 1][1];
    if (!overflows && (Math.abs(seconds) >= size || isLast)) {
      return formatter.format(amount, unit);
    }
    if (overflows) {
      const [biggerUnit, biggerSize] = units[i - 1];
      return formatter.format(Math.round(seconds / biggerSize), biggerUnit);
    }
  }
}

/**
 * Truncate text to at most `maxLength` grapheme clusters (user-perceived
 * characters), so Arabic letters with diacritics and emoji are never cut
 * in half. The ellipsis counts toward the limit.
 *
 * @param {object} [options]
 * @param {string} [options.ellipsis="…"]
 * @param {boolean} [options.wordBoundary=false] cut at the last space when possible
 */
export function truncateArabic(text, maxLength, options = {}) {
  const { ellipsis = "…", wordBoundary = false } = options;
  const value = assertString(text);
  assertString(ellipsis, "ellipsis");
  if (!Number.isInteger(maxLength) || maxLength < 1) {
    throw new TypeError("maxLength must be a positive integer");
  }
  const graphemes = typeof Intl.Segmenter === "function"
    ? [...new Intl.Segmenter("ar", { granularity: "grapheme" }).segment(value)]
        .map((part) => part.segment)
    : [...value];
  if (graphemes.length <= maxLength) return value;
  const ellipsisLength = [...ellipsis].length;
  if (maxLength <= ellipsisLength) return graphemes.slice(0, maxLength).join("");
  let cut = graphemes.slice(0, maxLength - ellipsisLength).join("");
  if (wordBoundary) {
    const boundary = cut.lastIndexOf(" ");
    if (boundary > 0) cut = cut.slice(0, boundary);
  }
  return cut.trimEnd() + ellipsis;
}

/** Compare two strings by Arabic collation (for Array.prototype.sort). */
export function compareArabic(a, b, locale = "ar") {
  return new Intl.Collator(locale).compare(assertString(a, "a"), assertString(b, "b"));
}

/** Return a new array sorted by Arabic collation; the input is not mutated. */
export function sortArabic(items, locale = "ar") {
  if (!Array.isArray(items)) throw new TypeError("items must be an array of strings");
  const collator = new Intl.Collator(locale);
  return [...items].sort((a, b) => {
    if (typeof a !== "string" || typeof b !== "string") {
      throw new TypeError("items must be an array of strings");
    }
    return collator.compare(a, b);
  });
}

/**
 * Normalize a Saudi mobile number to international form.
 * Accepts Arabic digits and 05 / 966 / 00966 / +966 prefixes.
 * Returns "+9665XXXXXXXX", or null when it is not a Saudi mobile.
 */
export function normalizeSaudiPhone(text) {
  let digits = toWesternDigits(assertString(text)).replace(/[\s\-()]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = `966${digits.slice(1)}`;
  if (!digits.startsWith("966") && digits.length === 9) digits = `966${digits}`;
  return /^9665\d{8}$/.test(digits) ? `+${digits}` : null;
}

// ---------- v1.1.0 additions ----------

/** Arabic punctuation normalization: ? -> ؟ , -> ، ; -> ؛ and spacing. */
export function normalizeArabicPunctuation(text) {
  return assertString(text)
    .replace(/\?/g, "؟").replace(/;/g, "؛")
    .replace(/,(?=\s|[\u0600-\u06FF])/g, "،")
    .replace(/\s+([،؛؟.!])/g, "$1")
    .replace(/([،؛])(?=\S)/g, "$1 ");
}

const KB_EN = "qwertyuiop[]asdfghjkl;'zxcvbnm,./`";
const KB_AR = "ضصثقفغعهخحجدشسيبلاتنمكطئءؤرلاىةوزظذ";
/** Fix text typed with wrong keyboard layout. direction: "en-to-ar" | "ar-to-en" | "auto" */
export function fixKeyboardLayout(text, direction = "auto") {
  const t = assertString(text);
  const dir = direction === "auto" ? (containsArabic(t) ? "ar-to-en" : "en-to-ar") : direction;
  const from = dir === "en-to-ar" ? KB_EN : KB_AR;
  const to = dir === "en-to-ar" ? KB_AR : KB_EN;
  return [...t].map((ch) => {
    const i = from.indexOf(ch.toLowerCase());
    return i >= 0 ? to[i] : ch;
  }).join("");
}

const ARABIZI_DIGITS = { "2": "ء", "3": "ع", "5": "خ", "6": "ط", "7": "ح", "8": "ق", "9": "ص" };
const ARABIZI_WORDS = { ana:"أنا", enta:"أنت", enti:"أنتِ", howa:"هو", heya:"هي", e7na:"إحنا", shukran:"شكرًا", salam:"سلام", sabah:"صباح", el:"ال", fe:"في", men:"من", ala:"على", "3ala":"على", ma3a:"مع", mesh:"مش", la2:"لأ", aywa:"أيوه", keda:"كده", kida:"كده", dilwa2ty:"دلوقتي", bukra:"بكرة", bokra:"بكرة", habibi:"حبيبي", yalla:"يلا", tamam:"تمام", kwayes:"كويس", awi:"أوي", gedan:"جدًا", bgd:"بجد", wallahi:"والله", inshallah:"إن شاء الله", mashallah:"ما شاء الله", ahlan:"أهلًا", keefak:"كيفك", kifak:"كيفك", shlonak:"شلونك", wayed:"وايد", chithi:"چذي", raye7:"رايح", rayeh:"رايح", madrasa:"مدرسة", elmadrasa:"المدرسة", beit:"بيت", elbeit:"البيت", shughl:"شغل", akel:"أكل", maya:"مية", ahwa:"قهوة", "2ahwa":"قهوة", sahib:"صاحب", sahbi:"صاحبي", khalas:"خلاص", bas:"بس", ya3ni:"يعني", ashan:"عشان", "3ashan":"عشان", lamma:"لما", delwa2ty:"دلوقتي" };
/** Franco-Arabic (Arabizi) chat text -> Arabic script. Dictionary + digit-letter rules. */
export function arabiziToArabic(text) {
  return assertString(text).split(/(\s+)/).map((tok) => {
    if (!tok.trim()) return tok;
    const lower = tok.toLowerCase();
    if (ARABIZI_WORDS[lower]) return ARABIZI_WORDS[lower];
    let out = lower
      .replace(/sh/g, "ش").replace(/kh/g, "خ").replace(/gh/g, "غ").replace(/th/g, "ث").replace(/dh/g, "ذ").replace(/ch/g, "تش")
      .replace(/3'/g, "غ").replace(/7'/g, "خ").replace(/9'/g, "ض").replace(/6'/g, "ظ");
    out = [...out].map((ch) => ARABIZI_DIGITS[ch] || ch).join("");
    const map = { a:"ا", b:"ب", t:"ت", j:"ج", d:"د", r:"ر", z:"ز", s:"س", f:"ف", q:"ق", k:"ك", l:"ل", m:"م", n:"ن", h:"ه", w:"و", y:"ي", e:"ي", i:"ي", o:"و", u:"و", g:"ج", p:"ب", v:"ف", x:"كس", c:"ك" };
    return [...out].map((ch) => map[ch] || ch).join("");
  }).join("");
}
/** Arabic script -> Franco-Arabic (Arabizi) with digit letters (ع=3, ح=7...). */
export function arabicToArabizi(text) {
  const map = { "ا":"a","أ":"a","إ":"e","آ":"a","ب":"b","ت":"t","ث":"th","ج":"j","ح":"7","خ":"5","د":"d","ذ":"dh","ر":"r","ز":"z","س":"s","ش":"sh","ص":"9","ض":"9'","ط":"6","ظ":"6'","ع":"3","غ":"gh","ف":"f","ق":"8","ك":"k","ل":"l","م":"m","ن":"n","ه":"h","ة":"a","و":"w","ؤ":"w","ي":"y","ى":"a","ئ":"y","ء":"2" };
  return [...stripDiacritics(assertString(text))].map((ch) => map[ch] ?? ch).join("");
}

export const ARABIC_STOPWORDS = ["في","من","إلى","على","أن","إن","ما","لا","لم","لن","هو","هي","كان","كانت","يكون","هذا","هذه","ذلك","تلك","التي","الذي","مع","عن","بعد","قبل","عند","لدى","بين","غير","أي","كل","أيضا","أيضًا","قد","لقد","ثم","أو","و","ف","ب","ل","ك","حتى","إذا","لو","لكن","بل","أما","إذ","ذو","ذات","نحو","لدى","لدن","أمام","خلف","تحت","فوق","دون","حول","لدى","أنا","نحن","أنت","أنتم","هم","هن","ليس","ليست","ذاك","هؤلاء","أولئك","متى","أين","كيف","لماذا","ماذا","منذ","خلال","ضد","نفس","ذات","أكثر","أقل","جدا","جدًا"];
const STOP_SET = new Set(ARABIC_STOPWORDS.map((w) => normalizeArabic(w)));
/** Tokenize Arabic text into words (diacritics kept attached). */
export function tokenizeArabic(text) { return words(assertString(text)); }
/** Remove Arabic stopwords. Returns remaining tokens. */
export function removeStopwords(text) {
  return tokenizeArabic(text).filter((w) => !STOP_SET.has(normalizeArabic(w)));
}

const STEM_PREFIXES = ["وال","فال","بال","كال","لال","ال","و","ف","ب","ل","ك","س","ي","ت","ن","أ"];
const STEM_SUFFIXES = ["هما","كما","هم","هن","كم","كن","نا","ني","ها","ه","ك","ي","ات","ون","ين","ان","ة","ت","ا"];
/** Light Arabic stemmer: strips common prefixes/suffixes (search-grade, not root extraction). */
export function stemArabic(word) {
  let w = normalizeArabic(assertString(word).trim());
  if (w.length <= 3) return w;
  for (const p of STEM_PREFIXES) {
    if (w.startsWith(p) && w.length - p.length >= 3) { w = w.slice(p.length); break; }
  }
  for (const s of STEM_SUFFIXES) {
    if (w.endsWith(s) && w.length - s.length >= 3) { w = w.slice(0, -s.length); break; }
  }
  return w;
}

const MONTHS = { "يناير":1,"كانون الثاني":1,"فبراير":2,"شباط":2,"مارس":3,"آذار":3,"أبريل":4,"نيسان":4,"مايو":5,"أيار":5,"يونيو":6,"حزيران":6,"يوليو":7,"تموز":7,"أغسطس":8,"آب":8,"سبتمبر":9,"أيلول":9,"أكتوبر":10,"تشرين الأول":10,"نوفمبر":11,"تشرين الثاني":11,"ديسمبر":12,"كانون الأول":12 };
/** Parse Arabic date text like "١٥ يناير ٢٠٢٦" or "15 كانون الثاني 2026" -> Date (UTC) or null. */
export function parseArabicDate(text) {
  const t = toWesternDigits(assertString(text)).trim();
  const m = t.match(/(\d{1,2})\s+(.+?)\s+(\d{4})/) || t.match(/(.+?)\s+(\d{1,2})[،,]?\s+(\d{4})/);
  if (!m) return null;
  let day, monthName, year;
  if (/^\d/.test(m[1])) { day = +m[1]; monthName = m[2].trim(); year = +m[3]; }
  else { monthName = m[1].trim(); day = +m[2]; year = +m[3]; }
  const month = MONTHS[monthName];
  if (!month || day < 1 || day > 31) return null;
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCDate() === day ? d : null;
}

// name/sub are [singular, dual, plural (3-10), accusative singular (11-99)].
const CURRENCIES = {
  SAR: { name: ["ريال", "ريالان", "ريالات", "ريالًا"], sub: ["هللة", "هللتان", "هللات", "هللةً"], digits: 2, locale: "ar-SA" },
  AED: { name: ["درهم", "درهمان", "دراهم", "درهمًا"], sub: ["فلس", "فلسان", "فلوس", "فلسًا"], digits: 2, locale: "ar-AE" },
  EGP: { name: ["جنيه", "جنيهان", "جنيهات", "جنيهًا"], sub: ["قرش", "قرشان", "قروش", "قرشًا"], digits: 2, locale: "ar-EG" },
  KWD: { name: ["دينار", "ديناران", "دنانير", "دينارًا"], sub: ["فلس", "فلسان", "فلوس", "فلسًا"], digits: 3, locale: "ar-KW" },
  QAR: { name: ["ريال", "ريالان", "ريالات", "ريالًا"], sub: ["درهم", "درهمان", "دراهم", "درهمًا"], digits: 2, locale: "ar-QA" },
  USD: { name: ["دولار", "دولاران", "دولارات", "دولارًا"], sub: ["سنت", "سنتان", "سنتات", "سنتًا"], digits: 2, locale: "ar-US" },
};

// "N <noun>" with correct number agreement: ريال واحد، ريالان، خمسة ريالات، أحد عشر ريالًا، مئة ريال.
function countedNoun(n, forms) {
  if (n === 1) return `${forms[0]} واحد`;
  if (n === 2) return forms[1];
  const last2 = n % 100;
  let noun = forms[0];
  if (last2 >= 3 && last2 <= 10) noun = forms[2];
  else if (last2 >= 11) noun = forms[3];
  return `${numberToArabicWords(n)} ${noun}`;
}

/**
 * Format money in Arabic, optionally spelled out (tafqeet-style) with correct
 * noun agreement: 1 -> "ريال واحد", 2 -> "ريالان", 5 -> "خمسة ريالات",
 * 11 -> "أحد عشر ريالًا", 100 -> "مئة ريال". Words mode supports
 * SAR, AED, EGP, KWD, QAR and USD and throws for other codes; numeric mode
 * uses Intl for any ISO code.
 */
export function formatArabicCurrency(amount, currency = "SAR", options = {}) {
  if (typeof amount !== "number" || !Number.isFinite(amount)) {
    throw new TypeError("amount must be a finite number");
  }
  if (options.words) {
    const c = CURRENCIES[currency];
    if (!c) throw new TypeError(`words mode supports: ${Object.keys(CURRENCIES).join(", ")}`);
    // Round once to minor units so 0.999 -> 1 whole, never "100 halalas".
    const unit = 10 ** c.digits;
    const minor = Math.round(Math.abs(amount) * unit);
    const whole = Math.floor(minor / unit);
    const frac = minor % unit;
    if (minor / unit >= 1_000_000_000_000) throw new RangeError("value is too large");
    const parts = [];
    if (whole || !frac) parts.push(whole ? countedNoun(whole, c.name) : `صفر ${c.name[0]}`);
    if (frac) parts.push(countedNoun(frac, c.sub));
    return (amount < 0 && minor ? "ناقص " : "") + parts.join(" و");
  }
  const c = CURRENCIES[currency];
  return new Intl.NumberFormat(options.locale || c?.locale || "ar-SA", { style: "currency", currency }).format(amount);
}

/** Text statistics: characters, words, sentences, avg word length, Arabic ratio. */
export function arabicTextStats(text) {
  const t = assertString(text);
  const ws = words(t);
  const sentences = t.split(/[.!؟?؛\n]+/).filter((s) => s.trim()).length;
  return {
    characters: [...t].length,
    words: ws.length,
    sentences,
    avgWordLength: ws.length ? +(ws.join("").length / ws.length).toFixed(2) : 0,
    avgSentenceLength: sentences ? +(ws.length / sentences).toFixed(2) : 0,
    arabicRatio: +arabicRatio(t).toFixed(3),
    readingMinutes: estimateArabicReadingTime(t).minutes,
  };
}
/** Rough Arabic readability score 0-100 (higher = easier), from sentence/word length. */
export function arabicReadability(text) {
  const st = arabicTextStats(text);
  if (!st.words) return 0;
  const score = 100 - Math.max(0, st.avgSentenceLength - 8) * 2.2 - Math.max(0, st.avgWordLength - 4) * 9;
  return Math.max(0, Math.min(100, Math.round(score)));
}

export default {
  stripDiacritics,
  stripTatweel,
  toWesternDigits,
  toArabicDigits,
  toPersianDigits,
  normalizeArabic,
  normalizeForSearch,
  containsArabic,
  arabicRatio,
  detectDirection,
  slugifyArabic,
  words,
  arabicEquals,
  findArabicMatches,
  arabicContains,
  highlightArabicMatches,
  ltrIsolate,
  rtlIsolate,
  stripBidiControls,
  parseArabicInt,
  parseArabicNumber,
  formatArabicNumber,
  formatHijri,
  gregorianToHijri,
  hijriToGregorian,
  foldExtendedLetters,
  normalizeArabicExtended,
  sanitizeArabicInput,
  estimateArabicReadingTime,
  arabicSimilarity,
  fuzzyArabicSearch,
  numberToArabicWords,
  tafqeet,
  transliterateArabic,
  arabicOrdinal,
  pluralizeArabic,
  formatArabicCompact,
  formatArabicRelativeTime,
  truncateArabic,
  compareArabic,
  sortArabic,
  normalizeSaudiPhone,
  normalizeArabicPunctuation,
  fixKeyboardLayout,
  arabiziToArabic,
  arabicToArabizi,
  ARABIC_STOPWORDS,
  tokenizeArabic,
  removeStopwords,
  stemArabic,
  parseArabicDate,
  formatArabicCurrency,
  arabicTextStats,
  arabicReadability,
};
