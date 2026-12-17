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

/** Convert Western digits 0-9 to Eastern Arabic (Persian/Urdu) digits ۰-۹. */
export function toPersianDigits(text) {
  return assertString(text).replace(/[0-9]/g, (d) =>
    String.fromCharCode(0x06f0 + Number(d)),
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

    let mapped = (EXTENDED_LETTERS[char] ?? char)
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

const EXTENDED_LETTERS = {
  "ک": "ك", "ی": "ي", "ے": "ي", "ھ": "ه", "ہ": "ه",
  "گ": "ك", "چ": "ج", "پ": "ب", "ڤ": "ف", "ژ": "ز",
  "ڭ": "ك", "ݢ": "ك", "ڨ": "ق", "ۏ": "و",
};

/**
 * Fold Persian/Urdu keyboard letters (ک ی گ چ پ …) to their closest
 * Arabic equivalents. These sneak into Arabic text from Persian/Urdu
 * keyboards and silently break search and matching.
 */
export function foldExtendedLetters(text) {
  return assertString(text).replace(/[کیےھہگچپڤژڭݢڨۏ]/g, (c) => EXTENDED_LETTERS[c] ?? c);
}

/**
 * Like normalizeArabic, but first folds Persian/Urdu letters.
 * Use for user input that may come from mixed keyboards.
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
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) rows[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      rows[i][j] = Math.min(
        rows[i - 1][j] + 1,
        rows[i][j - 1] + 1,
        rows[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
  }
  return rows[a.length][b.length];
}

/**
 * Similarity (0-1) between two texts after Arabic normalization, so
 * أ/ا and ة/ه differences cost nothing. 1 means identical after folding.
 */
export function arabicSimilarity(a, b) {
  const left = normalizeArabicExtended(assertString(a, "a"));
  const right = normalizeArabicExtended(assertString(b, "b"));
  if (!left && !right) return 1;
  if (!left || !right) return 0;
  return 1 - levenshtein(left, right) / Math.max(left.length, right.length);
}

/**
 * Fuzzy-search a list of strings with Arabic-aware similarity.
 * Returns [{ item, score }] sorted best-first, above `threshold`.
 */
export function fuzzyArabicSearch(query, items, options = {}) {
  const { threshold = 0.6, limit = 10 } = options;
  if (!Array.isArray(items)) throw new TypeError("items must be an array of strings");
  return items
    .map((item) => ({ item, score: arabicSimilarity(query, item) }))
    .filter((r) => r.score >= threshold)
    .sort((x, y) => y.score - x.score)
    .slice(0, limit);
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

/**
 * Arabic ordinal word for 1-20, masculine by default.
 * Example: arabicOrdinal(3) -> "الثالث", arabicOrdinal(3, "f") -> "الثالثة".
 * Larger numbers fall back to the numeral itself.
 */
export function arabicOrdinal(value, gender = "m") {
  if (!Number.isInteger(value) || value < 1) {
    throw new TypeError("value must be a positive integer");
  }
  const table = gender === "f" ? ORDINALS_F : ORDINALS_M;
  return table[value] ?? String(value);
}

/**
 * Pick the correct Arabic plural form for a count, following the
 * zero/one/two/few (3-10)/many (11-99)/other (100+) categories.
 * Example: pluralizeArabic(5, {few:"كتب", many:"كتابًا", other:"كتاب"})
 *          -> "5 كتب"
 */
export function pluralizeArabic(count, forms, options = {}) {
  if (typeof count !== "number" || Number.isNaN(count)) {
    throw new TypeError("count must be a number");
  }
  if (!forms || typeof forms !== "object") {
    throw new TypeError("forms must be an object");
  }
  const abs = Math.abs(count);
  const category =
    abs === 0 ? "zero" :
    abs === 1 ? "one" :
    abs === 2 ? "two" :
    abs % 100 >= 3 && abs % 100 <= 10 ? "few" :
    abs % 100 >= 11 && abs % 100 <= 99 ? "many" : "other";
  const form = forms[category] ?? forms.other ?? forms.many ?? forms.few;
  if (!form) throw new TypeError(`forms.${category} (or forms.other) is required`);
  if (options.withNumber === false) return form;
  const number = options.arabicDigits ? toArabicDigits(String(count)) : String(count);
  return `${number} ${form}`;
}

/** Compact Arabic number, e.g. 12500 -> "١٢٫٥ ألف" (locale-dependent). */
export function formatArabicCompact(value, locale = "ar-EG") {
  if (typeof value !== "number" || Number.isNaN(value)) {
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
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size || unit === "second") {
      return formatter.format(Math.round(seconds / size), unit);
    }
  }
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
  ltrIsolate,
  rtlIsolate,
  stripBidiControls,
  parseArabicInt,
  formatArabicNumber,
  formatHijri,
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
  normalizeSaudiPhone,
};
