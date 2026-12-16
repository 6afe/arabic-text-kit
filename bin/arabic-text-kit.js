#!/usr/bin/env node
/**
 * arabic-text-kit CLI
 *
 *   arabic-text-kit normalize "الإدارة"
 *   arabic-text-kit slug "مرحبا بالعالم"
 *   arabic-text-kit transliterate "محمّد"
 *   arabic-text-kit tafqeet 1250
 *   arabic-text-kit direction "Hello مرحبا"
 *   echo "الإدارة" | arabic-text-kit normalize
 */
import {
  normalizeArabic,
  slugifyArabic,
  transliterateArabic,
  tafqeet,
  detectDirection,
  stripDiacritics,
  toArabicDigits,
  toWesternDigits,
  normalizeSaudiPhone,
} from "../src/index.js";

const COMMANDS = {
  normalize: (text) => normalizeArabic(text),
  slug: (text) => slugifyArabic(text),
  transliterate: (text) => transliterateArabic(text),
  tafqeet: (text) => tafqeet(Number.parseInt(toWesternDigits(text), 10)),
  direction: (text) => detectDirection(text),
  strip: (text) => stripDiacritics(text),
  "arabic-digits": (text) => toArabicDigits(text),
  "western-digits": (text) => toWesternDigits(text),
  phone: (text) => normalizeSaudiPhone(text) ?? "invalid Saudi mobile number",
};

const [command, ...rest] = process.argv.slice(2);

if (!command || command === "--help" || command === "-h" || !(command in COMMANDS)) {
  console.log(`arabic-text-kit — Arabic text utilities

Usage: arabic-text-kit <command> [text...]
       echo "text" | arabic-text-kit <command>

Commands:
  normalize        Normalize Arabic for search (الإدارة -> الاداره)
  slug             URL slug from Arabic text
  transliterate    Arabic to Latin letters
  tafqeet          Number to Arabic words (1250 -> ألف ومئتان وخمسون ريالًا)
  direction        Detect rtl / ltr
  strip            Remove diacritics (tashkeel)
  arabic-digits    2026 -> ٢٠٢٦
  western-digits   ٢٠٢٦ -> 2026
  phone            Normalize a Saudi mobile to +9665XXXXXXXX`);
  process.exit(command && !(command in COMMANDS) ? 1 : 0);
}

let input = rest.join(" ");
if (!input && !process.stdin.isTTY) {
  input = await new Promise((resolve) => {
    let data = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => (data += chunk));
    process.stdin.on("end", () => resolve(data.trim()));
  });
}

if (!input) {
  console.error(`Missing text. Usage: arabic-text-kit ${command} "text"`);
  process.exit(1);
}

console.log(COMMANDS[command](input));
