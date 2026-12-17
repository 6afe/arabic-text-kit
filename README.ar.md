# Bayān · بَيَان

**خلّ النص العربي واضح للكمبيوتر.**

`@6afe/bayan` · سابقًا `arabic-text-kit`


[▶ تجربة حية](https://6afe.github.io/arabic-text-kit/examples/demo.html) · [English README](README.md)

مكتبة JavaScript/TypeScript خفيفة وبدون مكتبات خارجية لمعالجة النصوص العربية:
تطبيع النص للبحث، بحث يفهم اختلاف الكتابة مع تظليل النتائج في النص الأصلي،
بحث ضبابي، إزالة التشكيل والتطويل، تحويل الأرقام، التفقيط (تحويل الرقم إلى
كلمات عربية للفواتير)، أدوات اتجاه النص RTL/Bidi، تنسيق التاريخ الهجري،
وإنشاء روابط من عناوين عربية. تدعم ESM وCommonJS معًا (`import` و`require`).

## التثبيت

```bash
npm install @6afe/bayan
```

## مثال سريع

```js
import { normalizeArabic, arabicContains, tafqeet } from "@6afe/bayan";

normalizeArabic("الإدارةُ الحديثة");        // "الاداره الحديثه"
arabicContains("أحمد ذهب إلى المدرسة", "احمد"); // true
tafqeet(1250);                               // "ألف ومئتان وخمسون ريالًا"
```

التوثيق الكامل لقائمة الدوال في [README الإنجليزي](README.md).
المساهمات مرحب بها — شوف [CONTRIBUTING.md](CONTRIBUTING.md).
الرخصة: MIT.

> ملاحظة: المكتبة كانت منشورة باسم `arabic-text-kit` وصارت **بيان (Bayān)** على npm باسم `@6afe/bayan`. اسم مستودع GitHub يبقى كما هو حتى لا تنكسر الروابط الحالية، وأمر `arabic-text-kit` في سطر الأوامر يبقى اختصارًا لـ`bayan`.
