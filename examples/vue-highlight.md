# Highlight Arabic search results in Vue 3

In a Vue 3 app with `@6afe/bayan` installed, paste this into `App.vue`:

```vue
<script setup>
import { computed, ref } from "vue";
import { findArabicMatches } from "@6afe/bayan";

const text = "الإدارة الحديثة والإداره القديمة";
const query = ref("الادارة");

const parts = computed(() => {
  const result = [];
  let cursor = 0;

  for (const { start, end } of findArabicMatches(text, query.value)) {
    if (cursor < start) {
      result.push({ start: cursor, value: text.slice(cursor, start) });
    }
    result.push({ start, value: text.slice(start, end), match: true });
    cursor = end;
  }

  if (cursor < text.length) {
    result.push({ start: cursor, value: text.slice(cursor) });
  }
  return result;
});
</script>

<template>
  <label>Search <input v-model="query" type="search" dir="auto" /></label>
  <p lang="ar" dir="auto">
    <template v-for="part in parts" :key="part.start">
      <mark v-if="part.match">{{ part.value }}</mark>
      <template v-else>{{ part.value }}</template>
    </template>
  </p>
</template>
```

The initial query `الادارة` highlights both `الإدارة` and `الإداره`.
`findArabicMatches` returns offsets into the original string, so
`text.slice(start, end)` preserves each spelling, including any diacritics
inside the match.

Clear the input or try `كتاب`. With no matches, the cursor stays at zero
and the final slice renders the entire sentence without any highlights.
