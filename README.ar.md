# arabic-text-kit

[▶ تجربة حية](https://6afe.github.io/arabic-text-kit/examples/demo.html) · [English README](README.md)

مكتبة JavaScript/TypeScript خفيفة وبدون مكتبات خارجية لمعالجة النصوص العربية:
تطبيع النص للبحث، بحث يفهم اختلاف الكتابة مع تظليل النتائج في النص الأصلي،
بحث ضبابي، إزالة التشكيل والتطويل، تحويل الأرقام، التفقيط (تحويل الرقم إلى
كلمات عربية للفواتير)، أدوات اتجاه النص RTL/Bidi، تنسيق التاريخ الهجري،
وإنشاء روابط من عناوين عربية. تدعم ESM وCommonJS معًا (`import` و`require`).

## التثبيت

```bash
npm install arabic-text-kit
```

## مثال سريع

```js
import { normalizeArabic, arabicContains, tafqeet } from "arabic-text-kit";

normalizeArabic("الإدارةُ الحديثة");        // "الاداره الحديثه"
arabicContains("أحمد ذهب إلى المدرسة", "احمد"); // true
tafqeet(1250);                               // "ألف ومئتان وخمسون ريالًا"
```

التوثيق الكامل لقائمة الدوال في [README الإنجليزي](README.md).
المساهمات مرحب بها — شوف [CONTRIBUTING.md](CONTRIBUTING.md).
الرخصة: MIT.
