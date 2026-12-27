<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import UiField from "@/components/ui/UiField.vue";
import { fullMoment } from "@/lib/observe/explore-rows";
import { fromNow, readTime } from "@/lib/tools/time";
import ToolOutput from "./ToolOutput.vue";
const { t, locale } = useI18n();
const now = () => String(Math.floor(Date.now() / 1000));
const text = ref(now());
const ms = computed(() => readTime(text.value));
const results = computed(() => (ms.value === null ? [] : [
  { label: t("tools.time.local"), value: fullMoment(ms.value) },
  { label: "ISO 8601 (UTC)", value: new Date(ms.value).toISOString() },
  { label: t("tools.time.seconds"), value: String(Math.floor(ms.value / 1000)) },
  { label: t("tools.time.millis"), value: String(ms.value) },
  { label: t("tools.time.relative"), value: fromNow(ms.value, locale.value) },
]));
</script>
<template>
  <div class="flex flex-col gap-4">
    <UiField v-slot="{ id, invalid, describedby }" :label="t('tools.time.value')" :hint="t('tools.time.hint')" :error="text.trim() && ms === null ? t('tools.time.invalid') : null">
      <div class="flex gap-2">
        <input :id="id" v-model="text" type="text" class="field max-w-96 font-mono" spellcheck="false" autocomplete="off" :aria-invalid="invalid" :aria-describedby="describedby" />
        <button type="button" class="btn" @click="text = now()">{{ t("tools.time.now") }}</button>
      </div>
    </UiField>
    <div class="grid grid-cols-1 gap-2 @xl:grid-cols-2"><ToolOutput v-for="r in results" :key="r.label" :label="r.label" :value="r.value" /></div>
  </div>
</template>
