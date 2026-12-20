# Bayān · بَيَان

**أدوات لمعالجة النصوص العربية في JavaScript وTypeScript**

[جرّب المكتبة في المتصفح](https://6afe.github.io/arabic-text-kit/examples/demo.html) · [English README](README.md)

## لماذا بيان؟

قد يكتب القارئ `الادارة` بحثًا عن `الإدارة` أو `الإداره`. تتعامل المقارنة الحرفية معها على أنها ثلاث كلمات مختلفة.
يتيح لك «بيان» توحيد صيغ الكتابة عند البحث واكتشاف التكرار، مع الاحتفاظ بالنص الأصلي لعرض النتائج وتظليلها.

## متى تستخدم المكتبة؟

- **البحث** — طابِق الكلمات رغم اختلاف الهمزات والتشكيل، أو استخدم البحث التقريبي لترتيب النتائج بحسب درجة التشابه.
- **الفواتير** — اكتب المبالغ بالحروف (التفقيط) وراعِ صيغة العملة مع العدد، مثل «ريالان» و«خمسة ريالات».
- **المحادثات** — صحّح ما كُتب بلوحة مفاتيح إنجليزية مثل `sghl`، أو حوّل العربيزي مثل `ana raye7` إلى «أنا رايح».
- **نشر المحتوى** — أنشئ روابط من العناوين العربية، واعرض التاريخ الهجري، وقدّر وقت القراءة، واختصر النص مع الحفاظ على التشكيل والرموز التعبيرية.

## التثبيت

```bash
npm install @6afe/bayan
```

تعمل المكتبة في Node.js من الإصدار 18 فما فوق، وفي المتصفحات وDeno وBun، دون تبعيات خارجية أو خطوة بناء.
يمكنك استيراد الدوال باستخدام `import { normalizeArabic } from "@6afe/bayan"` أو `const { normalizeArabic } = require("@6afe/bayan")`.

> نُشرت المكتبة سابقًا باسم `arabic-text-kit`، واسمها الآن على npm هو `@6afe/bayan`.
> احتفظ المستودع باسمه القديم حفاظًا على الروابط، ولا يزال الأمر `arabic-text-kit` يعمل كاسم بديل للأمر `bayan`.

## الاستخدام

```js
import {
  normalizeArabic,
  stripDiacritics,
  toWesternDigits,
  toArabicDigits,
  detectDirection,
  slugifyArabic,
} from "@6afe/bayan";

normalizeArabic("الإدارةُ الحديثة");      // "الاداره الحديثه"
normalizeArabic("مدرسة") === normalizeArabic("مدرسه"); // true

stripDiacritics("السَّلَامُ عَلَيْكُمْ");   // "السلام عليكم"
toWesternDigits("عام ٢٠٢٦");              // "عام 2026"
toArabicDigits("2026");                    // "٢٠٢٦"
detectDirection("مرحبا بالعالم");          // "rtl"
slugifyArabic("مرحبا بالعالم ٢٠٢٦");      // "mrhba-balaalm-2026"
```

للبحث عن كلمة بصيغ كتابة مختلفة وتظليلها كما وردت في النص الأصلي، استخدم الدوال التالية.

```js
import { arabicContains, findArabicMatches, highlightArabicMatches, formatHijri } from "@6afe/bayan";

arabicContains("أحمد ذهب إلى المدرسة", "احمد"); // true
findArabicMatches("الإدارة الحديثة", "الادارة");
// [{ start: 0, end: 7, text: "الإدارة" }]
highlightArabicMatches("الإدارة الحديثة", "الادارة");
// "<mark>الإدارة</mark> الحديثة"  (HTML in the text is escaped)
formatHijri(new Date()); // e.g. "٦ رجب ١٤٤٨ هـ"
```

### فهرسة النصوص للبحث

```js
import { normalizeForSearch } from "@6afe/bayan";

// Index once, then normalize every query the same way:
const index = articles.map((a) => normalizeForSearch(a.title));
const query = normalizeForSearch(userInput);
const hits = index.filter((title) => title.includes(query));
```

### تظليل نتائج البحث في React

بعد تثبيت `@6afe/bayan` في تطبيق React، استخدم `findArabicMatches` لتحديد مواضع الكلمات المطابقة.

```js
import { createElement } from "react";
import { findArabicMatches } from "@6afe/bayan";

function HighlightedArabic({ text, query }) {
  const children = [];
  let cursor = 0;

  for (const { start, end } of findArabicMatches(text, query)) {
    children.push(text.slice(cursor, start));
    children.push(createElement("mark", { key: start }, text.slice(start, end)));
    cursor = end;
  }

  children.push(text.slice(cursor));
  return createElement("span", { dir: "auto" }, children);
}

export default function App() {
  return createElement(HighlightedArabic, {
    text: "الإدارة الحديثة والإداره القديمة",
    query: "الادارة",
  });
}
```

يظلّل المكوّن كلمتَي `الإدارة` و`الإداره` دون تغيير طريقة كتابتهما.
يشير `start` إلى بداية المطابقة و`end` إلى أول موضع بعدها في النص الأصلي، لذا استخدم
`text.slice(start, end)` على النص الأصلي. إذا كان حقل البحث فارغًا أو لم توجد مطابقة، يعرض المكوّن النص دون عناصر `<mark>`.

### تصحيح الكتابة وتنسيق المبالغ والتواريخ

استورد الدوال الواردة في المثال من `@6afe/bayan`. لتفقيط مبلغ مع وحدات العملة وأجزائها، مرّر الخيار `{ words: true }` إلى `formatArabicCurrency`.

```js
fixKeyboardLayout("sghl");                    // "سلام"
arabiziToArabic("ana raye7 elmadrasa bukra"); // "أنا رايح المدرسة بكرة"
stemArabic("والكتابات");                      // "كتاب"
parseArabicDate("١٥ يناير ٢٠٢٦");             // Date 2026-01-15
formatArabicCurrency(1234.5, "SAR", { words: true });
// "ألف ومئتان وأربعة وثلاثون ريالًا وخمسون هللةً"  (2 -> "ريالان", 5 -> "خمسة ريالات")
hijriToGregorian(1448, 7, 8);                    // Date 2026-12-17 (UTC midnight, Umm al-Qura)
gregorianToHijri(new Date("2026-12-17"));       // { year: 1448, month: 7, day: 8 }
```

## مرجع الدوال

| الدالة | الوصف |
| --- | --- |
| `normalizeArabic(text, options?)` | توحيد صور الألف والتاء المربوطة والهاء والألف المقصورة والياء والأرقام، وإزالة التشكيل والتطويل |
| `normalizeForSearch(text, options?)` | اسم بديل للدالة `normalizeArabic` عند استخدامها للبحث |
| `stripDiacritics(text)` | إزالة الحركات وعلامات التشكيل |
| `stripTatweel(text)` | حذف التطويل (ـ) |
| `toWesternDigits(text)` | تحويل `٠١٢٣` و`۰۱۲۳` إلى `0123` |
| `toArabicDigits(text)` | تحويل `0123` إلى `٠١٢٣` |
| `toPersianDigits(text)` | تحويل `0123` إلى `۰۱۲۳` |
| `containsArabic(text)` | التحقق من وجود حرف عربي واحد على الأقل |
| `arabicRatio(text)` | حساب نسبة الحروف العربية إلى مجموع الحروف، بين 0 و1 |
| `detectDirection(text)` | تحديد اتجاه النص بحسب الحروف الغالبة (`rtl` أو `ltr`) |
| `slugifyArabic(text, options?)` | إنشاء مقطع رابط بأحرف لاتينية مع إمكان تحديد الفاصل `separator` والطول الأقصى `maxLength` |
| `words(text)` | تقسيم النص إلى كلمات مع تجاهل علامات الترقيم |
| `arabicEquals(a, b)` | مقارنة نصّين بعد توحيد صيغ الكتابة |
| `arabicContains(text, query)` | البحث في النص مع تجاهل اختلاف صيغ الكتابة |
| `findArabicMatches(text, query)` | تحديد مواضع المطابقات في النص الأصلي لتظليلها |
| `highlightArabicMatches(text, query, options?)` | إحاطة المطابقات بعنصر `<mark>` مع ترميز محارف HTML الخاصة افتراضيًا |
| `ltrIsolate(text)` / `rtlIsolate(text)` | عزل مقطع يتجه إلى اليمين أو اليسار داخل نص مختلط الاتجاهات |
| `stripBidiControls(text)` | حذف محارف التحكّم في اتجاه الكتابة |
| `parseArabicInt(text)` | قراءة عدد صحيح حتى عند مزج أشكال الأرقام |
| `parseArabicNumber(text)` | قراءة الأعداد العشرية أيضًا، مثل تحويل `١٬٢٣٤٫٥` إلى `1234.5` |
| `formatArabicNumber(value, locale?)` | عرض العدد بالأرقام العربية الهندية |
| `formatHijri(date, locale?)` | عرض التاريخ بالتقويم الهجري |
| `hijriToGregorian(y, m, d, {calendar?})` | تحويل التاريخ الهجري إلى `Date` ميلادي عند منتصف الليل بالتوقيت العالمي، وفق تقويم أم القرى افتراضيًا، مع إطلاق `RangeError` للتواريخ غير الممكنة |
| `gregorianToHijri(date, {calendar?})` | تحويل التاريخ الميلادي إلى تاريخ هجري بصيغة `{ year, month, day }` قد يختلف يومًا عن الرؤية المحلية للهلال |
| `foldExtendedLetters(text)` | تحويل حروف فارسية وأردية مثل ک و«ی» وگ إلى نظائرها العربية |
| `normalizeArabicExtended(text, options?)` | توحيد صيغ الكتابة بما فيها الحروف الفارسية والأردية |
| `sanitizeArabicInput(text)` | تنظيف المدخلات بضبط المسافات والترقيم وإزالة محارف التحكّم في الاتجاه |
| `estimateArabicReadingTime(text, wpm?)` | حساب عدد الكلمات وتقدير وقت القراءة |
| `arabicSimilarity(a, b)` | قياس التشابه بين نصّين بعد توحيد الكتابة بدرجة بين 0 و1 |
| `fuzzyArabicSearch(query, items, options?)` | البحث التقريبي في قائمة نصوص وترتيب النتائج بحسب التشابه |
| `numberToArabicWords(n)` / `tafqeet(n, currency?)` | كتابة الأعداد بالحروف وتفقيط المبالغ في الفواتير |
| `transliterateArabic(text)` | نقل النص العربي إلى أحرف لاتينية |
| `arabicOrdinal(n, gender?)` | كتابة الأعداد الترتيبية من 1 إلى 100 بصيغة المذكّر أو المؤنّث، مثل الأول والأولى |
| `pluralizeArabic(count, forms, options?)` | اختيار صيغة الاسم المناسبة للعدد، مثل «5 كتب» و«25 كتابًا» |
| `formatArabicCompact(n, locale?)` | عرض الأعداد بصيغة مختصرة، مثل «١٢٫٥ ألف» |
| `formatArabicRelativeTime(date, options?)` | التعبير عن الوقت نسبيًا، مثل «قبل ساعتين» أو «بعد ٣ أيام» |
| `truncateArabic(text, maxLength, options?)` | اختصار النص دون فصل التشكيل عن الحروف أو تجزئة الرموز التعبيرية |
| `compareArabic(a, b)` / `sortArabic(items)` | مقارنة النصوص وترتيبها وفق قواعد الفرز العربية |
| `normalizeSaudiPhone(text)` | توحيد أرقام الجوال السعودية بصيغة `+9665XXXXXXXX` مع قبول الأرقام العربية الهندية |
| `fixKeyboardLayout(text, direction?)` | اكتشاف تخطيط لوحة المفاتيح وتصحيح الكتابة، مثل تحويل `sghl` إلى «سلام» |
| `arabiziToArabic(text)` / `arabicToArabizi(text)` | التحويل بين العربيزي والحروف العربية في الاتجاهين، حيث يمثّل 3 حرف ع و7 حرف ح |
| `stemArabic(word)` | تجريد الكلمة من بعض السوابق واللواحق للبحث، مثل تحويل «والكتابات» إلى «كتاب» |
| `ARABIC_STOPWORDS` / `removeStopwords(text)` / `tokenizeArabic(text)` | قائمة الكلمات الشائعة المستبعدة من البحث، ودالتان لحذفها وتقسيم النص إلى وحدات |
| `parseArabicDate(text)` | قراءة تاريخ مثل «١٥ يناير ٢٠٢٦» أو «15 كانون الثاني 2026» وتحويله إلى `Date` |
| `formatArabicCurrency(amount, currency?, options?)` | عرض المبلغ بالأرقام أو بالحروف مع مراعاة صيغة العملة، مثل «ريالان» و«خمسة ريالات»، للعملات SAR وAED وEGP وKWD وQAR وUSD |
| `normalizeArabicPunctuation(text)` | توحيد علامات الترقيم العربية وضبط المسافات حولها، مثل استبدال `?` بعلامة `؟` |
| `arabicTextStats(text)` / `arabicReadability(text)` | حساب إحصاءات النص ومتوسطاته وتقدير سهولة القراءة بدرجة من 0 إلى 100 |

خيارات `normalizeArabic` مفعّلة افتراضيًا (`true`)، وهي `tehMarbuta` و`alefMaksura` و`hamza`
(تحويل ؤ إلى و، وئ إلى ي) و`extendedLetters` (مثل ک، ی، گ) و`digits` و`lowercase`.
تفكّ الدالة تلقائيًا الأشكال المركّبة مثل ﷲ وﻻ إلى حروفها.

تتضمن الحزمة تعريفات الأنواع لـ TypeScript.

## سطر الأوامر

```bash
npx @6afe/bayan normalize "الإدارة"      # الاداره
npx @6afe/bayan slug "مرحبا بالعالم"     # mrhba-balaalm
npx @6afe/bayan tafqeet 1250             # ألف ومئتان وخمسون ريالًا
npx @6afe/bayan ordinal 25               # الخامس والعشرون
echo "محمّد" | npx @6afe/bayan transliterate
```

## أمثلة قابلة للتشغيل

تجد في مجلد [الأمثلة](examples/) ملفات تعمل دون تبعيات إضافية.

- [البحث](examples/search.mjs) — شغّل `node examples/search.mjs` لتجربة البحث عن صيغ مختلفة للكلمة وتظليل المطابقات وترتيب النتائج التقريبية.
- [الفواتير](examples/invoice.mjs) — التفقيط وأسماء العملات وصيغ الجمع والتواريخ الهجرية.
- [المحادثات](examples/chat-input.mjs) — تصحيح تخطيط لوحة المفاتيح وتحويل العربيزي وتنظيف المدخلات.
- [العرض التفاعلي](examples/demo.html) — [جرّبه مباشرة](https://6afe.github.io/arabic-text-kit/examples/demo.html) أو شغّل خادمًا محليًا من جذر المشروع بالأمر `npx serve .`.

## التطوير

```bash
npm test   # node --test, no dependencies to install
```

## خطة التطوير

- [x] تنسيق التاريخ الهجري
- [x] كتابة الأعداد بالحروف العربية
- [x] البحث التقريبي في النصوص العربية
- [x] دعم ESM وCommonJS وتظليل المطابقات بأمان في HTML
- [ ] إتاحة جدول اختياري أكثر صرامة لنقل الحروف العربية إلى اللاتينية في الروابط
- [ ] إضافة أداة لوصل الحروف العربية عند عرضها في PDF وCanvas

نرحّب ببلاغات المشكلات وطلبات الدمج. راجع [دليل المساهمة](CONTRIBUTING.md) أو اختر إحدى [المهام المناسبة للمبتدئين](https://github.com/6afe/arabic-text-kit/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22).

شكرًا لكل من ساهم في المكتبة، ومنهم [@A3GlS](https://github.com/A3GlS) لمثال التظليل في React،
و[@ab0dah](https://github.com/ab0dah) لدالة `toPersianDigits`، و[@mahdi-taghi](https://github.com/mahdi-taghi) لاختبارات الهمزة في الروابط.

## الرخصة

[MIT](LICENSE)
