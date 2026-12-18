export interface NormalizeOptions {
  tehMarbuta?: boolean;
  alefMaksura?: boolean;
  /** Fold ؤ -> و and ئ -> ي (default true). */
  hamza?: boolean;
  /** Fold Persian/Urdu keyboard letters, e.g. ک -> ك (default true). */
  extendedLetters?: boolean;
  digits?: boolean;
  lowercase?: boolean;
}

export interface SlugOptions {
  /** Single character between words (default "-"). */
  separator?: string;
  /** Cap slug length, cut at a word boundary when possible. */
  maxLength?: number;
}

export interface HighlightOptions {
  open?: string;
  close?: string;
  /** Escape HTML in the original text (default true). */
  escapeHtml?: boolean;
}

export interface TruncateOptions {
  ellipsis?: string;
  wordBoundary?: boolean;
}

export declare function stripDiacritics(text: string): string;
export declare function stripTatweel(text: string): string;
export declare function toWesternDigits(text: string): string;
export declare function toArabicDigits(text: string): string;
export declare function toPersianDigits(text: string): string;
export declare function normalizeArabic(text: string, options?: NormalizeOptions): string;
export declare function normalizeForSearch(text: string, options?: NormalizeOptions): string;
export declare function containsArabic(text: string): boolean;
export declare function arabicRatio(text: string): number;
export declare function detectDirection(text: string): "rtl" | "ltr";
export declare function slugifyArabic(text: string, options?: SlugOptions): string;
export declare function words(text: string): string[];
export declare function arabicEquals(a: string, b: string): boolean;
export interface ArabicMatch { start: number; end: number; text: string; }
export declare function findArabicMatches(text: string, query: string): ArabicMatch[];
export declare function arabicContains(text: string, query: string): boolean;
export declare function highlightArabicMatches(text: string, query: string, options?: HighlightOptions): string;
export declare function ltrIsolate(text: string): string;
export declare function rtlIsolate(text: string): string;
export declare function stripBidiControls(text: string): string;
export declare function parseArabicInt(text: string): number | null;
export declare function parseArabicNumber(text: string): number | null;
export declare function formatArabicNumber(value: number | bigint, locale?: string): string;
export declare function formatHijri(date: Date | string | number, locale?: string): string;
export interface HijriDate { year: number; month: number; day: number }
export interface HijriOptions { calendar?: "islamic-umalqura" | "islamic-civil" | "islamic" }
export declare function gregorianToHijri(date: Date | string | number, options?: HijriOptions): HijriDate;
export declare function hijriToGregorian(year: number, month: number, day: number, options?: HijriOptions): Date;
export declare function foldExtendedLetters(text: string): string;
export declare function normalizeArabicExtended(text: string, options?: NormalizeOptions): string;
export declare function sanitizeArabicInput(text: string): string;
export interface ReadingTime { words: number; minutes: number; seconds: number; }
export declare function estimateArabicReadingTime(text: string, wordsPerMinute?: number): ReadingTime;
export declare function arabicSimilarity(a: string, b: string): number;
export interface FuzzyResult { item: string; score: number; }
export declare function fuzzyArabicSearch(query: string, items: string[], options?: { threshold?: number; limit?: number }): FuzzyResult[];
export declare function numberToArabicWords(value: number): string;
export declare function tafqeet(value: number, currency?: string): string;
export declare function transliterateArabic(text: string): string;
export declare function arabicOrdinal(value: number, gender?: "m" | "f"): string;
export interface PluralForms {
  zero?: string; one?: string; two?: string;
  few?: string; many?: string; other?: string;
}
export declare function pluralizeArabic(
  count: number,
  forms: PluralForms,
  options?: { withNumber?: boolean; arabicDigits?: boolean },
): string;
export declare function formatArabicCompact(value: number | bigint, locale?: string): string;
export declare function formatArabicRelativeTime(
  date: Date | string | number,
  options?: { locale?: string; now?: Date | string | number },
): string;
export declare function truncateArabic(text: string, maxLength: number, options?: TruncateOptions): string;
export declare function compareArabic(a: string, b: string, locale?: string): number;
export declare function sortArabic(items: string[], locale?: string): string[];
export declare function normalizeSaudiPhone(text: string): string | null;

export declare function normalizeArabicPunctuation(text: string): string;
export declare function fixKeyboardLayout(text: string, direction?: "en-to-ar" | "ar-to-en" | "auto"): string;
export declare function arabiziToArabic(text: string): string;
export declare function arabicToArabizi(text: string): string;
export declare const ARABIC_STOPWORDS: string[];
export declare function tokenizeArabic(text: string): string[];
export declare function removeStopwords(text: string): string[];
export declare function stemArabic(word: string): string;
export declare function parseArabicDate(text: string): Date | null;
export declare function formatArabicCurrency(amount: number, currency?: string, options?: { words?: boolean; locale?: string }): string;
export interface ArabicTextStats { characters: number; words: number; sentences: number; avgWordLength: number; avgSentenceLength: number; arabicRatio: number; readingMinutes: number; }
export declare function arabicTextStats(text: string): ArabicTextStats;
export declare function arabicReadability(text: string): number;

declare const arabicTextKit: {
  stripDiacritics: typeof stripDiacritics;
  stripTatweel: typeof stripTatweel;
  toWesternDigits: typeof toWesternDigits;
  toArabicDigits: typeof toArabicDigits;
  toPersianDigits: typeof toPersianDigits;
  normalizeArabic: typeof normalizeArabic;
  normalizeForSearch: typeof normalizeForSearch;
  containsArabic: typeof containsArabic;
  arabicRatio: typeof arabicRatio;
  detectDirection: typeof detectDirection;
  slugifyArabic: typeof slugifyArabic;
  words: typeof words;
  arabicEquals: typeof arabicEquals;
  findArabicMatches: typeof findArabicMatches;
  arabicContains: typeof arabicContains;
  highlightArabicMatches: typeof highlightArabicMatches;
  ltrIsolate: typeof ltrIsolate;
  rtlIsolate: typeof rtlIsolate;
  stripBidiControls: typeof stripBidiControls;
  parseArabicInt: typeof parseArabicInt;
  parseArabicNumber: typeof parseArabicNumber;
  formatArabicNumber: typeof formatArabicNumber;
  formatHijri: typeof formatHijri;
  gregorianToHijri: typeof gregorianToHijri;
  hijriToGregorian: typeof hijriToGregorian;
  foldExtendedLetters: typeof foldExtendedLetters;
  normalizeArabicExtended: typeof normalizeArabicExtended;
  sanitizeArabicInput: typeof sanitizeArabicInput;
  estimateArabicReadingTime: typeof estimateArabicReadingTime;
  arabicSimilarity: typeof arabicSimilarity;
  fuzzyArabicSearch: typeof fuzzyArabicSearch;
  numberToArabicWords: typeof numberToArabicWords;
  tafqeet: typeof tafqeet;
  transliterateArabic: typeof transliterateArabic;
  arabicOrdinal: typeof arabicOrdinal;
  pluralizeArabic: typeof pluralizeArabic;
  formatArabicCompact: typeof formatArabicCompact;
  formatArabicRelativeTime: typeof formatArabicRelativeTime;
  truncateArabic: typeof truncateArabic;
  compareArabic: typeof compareArabic;
  sortArabic: typeof sortArabic;
  normalizeSaudiPhone: typeof normalizeSaudiPhone;
  normalizeArabicPunctuation: typeof normalizeArabicPunctuation;
  fixKeyboardLayout: typeof fixKeyboardLayout;
  arabiziToArabic: typeof arabiziToArabic;
  arabicToArabizi: typeof arabicToArabizi;
  ARABIC_STOPWORDS: typeof ARABIC_STOPWORDS;
  tokenizeArabic: typeof tokenizeArabic;
  removeStopwords: typeof removeStopwords;
  stemArabic: typeof stemArabic;
  parseArabicDate: typeof parseArabicDate;
  formatArabicCurrency: typeof formatArabicCurrency;
  arabicTextStats: typeof arabicTextStats;
  arabicReadability: typeof arabicReadability;
};
export default arabicTextKit;
