// Chat-box input cleanup: wrong keyboard layout, Arabizi, bidi safety.
// Run: node examples/chat-input.mjs
// In your own project: import { ... } from "@6afe/bayan";
import {
  fixKeyboardLayout,
  arabiziToArabic,
  arabicToArabizi,
  sanitizeArabicInput,
  detectDirection,
  rtlIsolate,
} from "../src/index.js";

// Typed with the keyboard on the wrong layout:
console.log(fixKeyboardLayout("sghl")); // سلام
console.log(fixKeyboardLayout("lvhpf")); // مراحب

// Franco-Arabic (Arabizi) chat ⇄ Arabic script (3 = ع, 7 = ح):
console.log(arabiziToArabic("ana raye7 elmadrasa bukra")); // أنا رايح المدرسة بكرة
console.log(arabicToArabizi("أنا رايح المدرسة بكرة"));

// Clean pasted user input (spacing, punctuation, bidi controls):
console.log(sanitizeArabicInput("  مرحبا   بالعالم  ؟ "));

console.log(detectDirection("مرحبا بالعالم")); // rtl
// Keep mixed-direction text from scrambling in the UI:
console.log(`المستخدم ${rtlIsolate("أحمد")} كتب تعليقًا`);
