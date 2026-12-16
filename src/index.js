/**
 * arabic-text-kit
 * Small, dependency-free utilities for working with Arabic text in
 * JavaScript and TypeScript applications: search normalization,
 * diacritic removal, digit conversion, direction detection and slugs.
 */

const DIACRITICS = /[\u064B-\u065F\u0670\u06D6-\u06ED]/g;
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

/**
 * Normalize Arabic text so that visually equivalent spellings compare equal.
 * Useful before indexing, searching, deduplication or matching user input.
 *
 * @param {string} text
 * @param {object} [options]
 * @param {boolean} [options.tehMarbuta=true]  ة -> ه
 * @param {boolean} [options.alefMaksura=true] ى -> ي
 * @param {boolean} [options.digits=true]      ٠١٢ -> 012
 * @param {boolean} [options.lowercase=true]   lowercase Latin letters
 */
export function normalizeArabic(text, options = {}) {
  const {
    tehMarbuta = true,
    alefMaksura = true,
    digits = true,
    lowercase = true,
  } = options;

  let result = stripTatweel(stripDiacritics(assertString(text)))
    .replace(/[إأآٱ]/g, "ا")
    .replace(/\u0671/g, "ا");

  if (tehMarbuta) result = result.replace(/ة/g, "ه");
  if (alefMaksura) result = result.replace(/ى/g, "ي");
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
 * Example: slugifyArabic("مرحبا بالعالم ٢٠٢٦") -> "mrhba-balaalm-2026"
 */
export function slugifyArabic(text) {
  const normalized = toWesternDigits(stripDiacritics(assertString(text)))
    .toLowerCase()
    .replace(/لا/g, TRANSLITERATION["لا"]);

  let slug = "";
  for (const char of normalized) {
    if (char in TRANSLITERATION) slug += TRANSLITERATION[char];
    else if (/[a-z0-9]/.test(char)) slug += char;
    else slug += "-";
  }
  return slug.replace(/-+/g, "-").replace(/^-|-$/g, "");
}

/** Split text into words, ignoring punctuation and extra whitespace. */
export function words(text) {
  return assertString(text).match(/[\p{L}\p{N}]+/gu) ?? [];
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

    let mapped = char
      .replace(/[إأآٱ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي");
    mapped = toWesternDigits(mapped).toLowerCase();
    for (const out of mapped) {
      normalized += out;
      indexMap.push(i);
      lengthMap.push(char.length);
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
  const needle = normalizeArabic(assertString(query, "query"));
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
    matches.push({ start, end, text: haystack.slice(start, end) });
    from = at + needle.length;
  }
  return matches;
}

/** True when `text` contains `query`, ignoring Arabic spelling variants. */
export function arabicContains(text, query) {
  return findArabicMatches(text, query).length > 0;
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
  return Number.parseInt(cleaned, 10);
}

/** Format a number with Arabic-Indic digits, e.g. 2026 -> "٢٬٠٢٦". */
export function formatArabicNumber(value, locale = "ar-EG") {
  if (typeof value !== "number" || Number.isNaN(value)) {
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

export default {
  stripDiacritics,
  stripTatweel,
  toWesternDigits,
  toArabicDigits,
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
  ltrIsolate,
  rtlIsolate,
  stripBidiControls,
  parseArabicInt,
  formatArabicNumber,
  formatHijri,
};
