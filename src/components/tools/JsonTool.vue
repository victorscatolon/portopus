<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { reshape } from "@/lib/tools/json";
import ToolChoice from "./ToolChoice.vue";
import ToolInput from "./ToolInput.vue";
import ToolOutput from "./ToolOutput.vue";
const { t } = useI18n();
const text = ref("");
const shape = ref<"format" | "minify">("format");
const shapes = computed(() => (["format", "minify"] as const).map((value) => ({ value, label: t(`tools.json.${value}`) })));
const result = computed(() => reshape(text.value, shape.value === "minify"));
</script>
<template>
  <div class="flex flex-col gap-4">
    <ToolChoice v-model="shape" :label="t('tools.json.shape')" :options="shapes" />
    <ToolInput v-model="text" label="JSON" :rows="8" :error="result && 'error' in result ? t('tools.json.invalid', { message: result.error }) : null" />
    <ToolOutput v-if="result && 'text' in result" block :label="t('tools.result')" :value="result.text" />
  </div>
</template>
