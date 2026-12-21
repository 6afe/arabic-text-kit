# Vue 3: highlight Arabic search results

Install Bayān in a Vue 3 app with `npm install @6afe/bayan`, then save this
component as `ArabicHighlight.vue`:

```vue
<script setup>
import { computed, ref } from "vue";
import { findArabicMatches } from "@6afe/bayan";

const text = "الإدارة الحديثة والإداره المحلية";
const query = ref("الادارة");

const parts = computed(() => {
  const term = query.value.trim();
  const matches = term ? findArabicMatches(text, term) : [];
  const result = [];
  let cursor = 0;

  for (const { start, end } of matches) {
    if (start > cursor) {
      result.push({ start: cursor, value: text.slice(cursor, start), match: false });
    }
    result.push({ start, value: text.slice(start, end), match: true });
    cursor = end;
  }

  if (cursor < text.length) {
    result.push({ start: cursor, value: text.slice(cursor), match: false });
  }

  return result;
});
</script>

<template>
  <label>
    Search
    <input v-model="query" dir="auto" />
  </label>
  <p lang="ar" dir="rtl"><template v-for="part in parts" :key="part.start"><mark v-if="part.match">{{ part.value }}</mark><template v-else>{{ part.value }}</template></template></p>
</template>
```

The initial query highlights both `الإدارة` and `الإداره`. Clearing the
input or searching for an absent word shows the original text without highlights.
The offsets point into the original string, so slice `text` directly, not a
normalized copy. Vue interpolation escapes the text, so the example does not
need `v-html`.
