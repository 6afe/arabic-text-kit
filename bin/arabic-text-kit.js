#!/usr/bin/env node
/**
 * arabic-text-kit CLI
 *
 *   arabic-text-kit normalize "الإدارة"
 *   arabic-text-kit slug "مرحبا بالعالم"
 *   arabic-text-kit transliterate "محمّد"
 *   arabic-text-kit tafqeet 1250
 *   arabic-text-kit ordinal 25
 *   arabic-text-kit direction "Hello مرحبا"
 *   echo "الإدارة" | arabic-text-kit normalize
 */
import { readFileSync } from "node:fs";
import {
  normalizeArabic,
  slugifyArabic,
  transliterateArabic,
  tafqeet,
  arabicOrdinal,
  detectDirection,
  stripDiacritics,
  toArabicDigits,
  toWesternDigits,
  parseArabicInt,
  normalizeSaudiPhone,
} from "../src/index.js";

const COMMANDS = {
  normalize: (text) => normalizeArabic(text),
  slug: (text) => slugifyArabic(text),
  transliterate: (text) => transliterateArabic(text),
  tafqeet: (text) => {
    const value = parseArabicInt(text);
    if (value === null) throw new Error(`"${text}" is not an integer`);
    return tafqeet(value);
  },
  ordinal: (text) => {
    const value = parseArabicInt(text);
    if (value === null) throw new Error(`"${text}" is not an integer`);
    return arabicOrdinal(value);
  },
  direction: (text) => detectDirection(text),
  strip: (text) => stripDiacritics(text),
  "arabic-digits": (text) => toArabicDigits(text),
  "western-digits": (text) => toWesternDigits(text),
  phone: (text) => {
    const value = normalizeSaudiPhone(text);
    if (value === null) throw new Error(`"${text}" is not a valid Saudi mobile number`);
    return value;
  },
};

const HELP = `arabic-text-kit — Arabic text utilities

Usage: arabic-text-kit <command> [text...]
       echo "text" | arabic-text-kit <command>

Commands:
  normalize        Normalize Arabic for search (الإدارة -> الاداره)
  slug             URL slug from Arabic text
  transliterate    Arabic to Latin letters
  tafqeet          Number to Arabic words (1250 -> ألف ومئتان وخمسون ريالًا)
  ordinal          Ordinal word (25 -> الخامس والعشرون)
  direction        Detect rtl / ltr
  strip            Remove diacritics (tashkeel)
  arabic-digits    2026 -> ٢٠٢٦
  western-digits   ٢٠٢٦ -> 2026
  phone            Normalize a Saudi mobile to +9665XXXXXXXX

Options:
  -h, --help       Show this help
  -v, --version    Show the version`;

const [command, ...rest] = process.argv.slice(2);

if (!command || command === "--help" || command === "-h") {
  console.log(HELP);
  process.exit(0);
}
if (command === "--version" || command === "-v") {
  const pkg = JSON.parse(
    readFileSync(new URL("../package.json", import.meta.url), "utf8"),
  );
  console.log(pkg.version);
  process.exit(0);
}
if (!(command in COMMANDS)) {
  console.error(`Unknown command: ${command}\n\n${HELP}`);
  process.exit(1);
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

try {
  console.log(COMMANDS[command](input));
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exit(1);
}
