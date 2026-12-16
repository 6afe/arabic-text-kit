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
};
export default arabicTextKit;
