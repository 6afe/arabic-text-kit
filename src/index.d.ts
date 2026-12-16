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

declare const arabicTextKit: {
  stripDiacritics: typeof stripDiacritics;
  stripTatweel: typeof stripTatweel;
  toWesternDigits: typeof toWesternDigits;
  toArabicDigits: typeof toArabicDigits;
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
};
export default arabicTextKit;
