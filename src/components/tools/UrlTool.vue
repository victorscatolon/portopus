<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { readUrl } from "@/lib/tools/url";
import ToolInput from "./ToolInput.vue";
import ToolOutput from "./ToolOutput.vue";
const { t } = useI18n();
const text = ref("");
const url = computed(() => readUrl(text.value));
const PARTS = ["scheme", "host", "port", "user", "password", "path", "fragment"] as const;
const parts = computed(() => PARTS.flatMap((name) => (url.value?.[name] ? [{ name, value: url.value[name] }] : [])));
</script>
<template>
  <div class="flex flex-col gap-4">
    <ToolInput v-model="text" :label="t('tools.url.address')" :rows="3" :error="text.trim() && !url ? t('tools.url.invalid') : null" placeholder="https://shop.example.com/orders?status=paid#top" />
    <div v-if="url" class="grid grid-cols-1 gap-2 @xl:grid-cols-2">
      <ToolOutput v-for="p in parts" :key="p.name" :label="t(`tools.url.${p.name}`)" :value="p.value" />
    </div>
    <section v-if="url?.query.length">
      <h3 class="mb-2 font-semibold">{{ t("tools.url.query") }}</h3>
      <div class="grid grid-cols-1 gap-2 @xl:grid-cols-2">
        <ToolOutput v-for="([name, value], i) in url.query" :key="i" :label="name" :value="value" />
      </div>
    </section>
  </div>
</template>
