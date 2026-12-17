export interface NormalizeOptions {
  tehMarbuta?: boolean;
  alefMaksura?: boolean;
  digits?: boolean;
  lowercase?: boolean;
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
export declare function slugifyArabic(text: string): string;
export declare function words(text: string): string[];
export declare function arabicEquals(a: string, b: string): boolean;
export interface ArabicMatch { start: number; end: number; text: string; }
export declare function findArabicMatches(text: string, query: string): ArabicMatch[];
export declare function arabicContains(text: string, query: string): boolean;
export declare function ltrIsolate(text: string): string;
export declare function rtlIsolate(text: string): string;
export declare function stripBidiControls(text: string): string;
export declare function parseArabicInt(text: string): number | null;
export declare function formatArabicNumber(value: number, locale?: string): string;
export declare function formatHijri(date: Date | string, locale?: string): string;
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
export declare function formatArabicCompact(value: number, locale?: string): string;
export declare function formatArabicRelativeTime(
  date: Date | string,
  options?: { locale?: string; now?: Date | string },
): string;
export declare function normalizeSaudiPhone(text: string): string | null;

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
  ltrIsolate: typeof ltrIsolate;
  rtlIsolate: typeof rtlIsolate;
  stripBidiControls: typeof stripBidiControls;
  parseArabicInt: typeof parseArabicInt;
  formatArabicNumber: typeof formatArabicNumber;
  formatHijri: typeof formatHijri;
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
  normalizeSaudiPhone: typeof normalizeSaudiPhone;
};
export default arabicTextKit;
