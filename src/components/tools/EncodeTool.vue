<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { decode, encode, ENCODINGS, type Encoding } from "@/lib/tools/encode";
import ToolChoice from "./ToolChoice.vue";
import ToolInput from "./ToolInput.vue";
import ToolOutput from "./ToolOutput.vue";
const { t } = useI18n();
const text = ref("");
const way = ref<"encode" | "decode">("encode");
const format = ref<Encoding>("base64");
const NAMES: Record<Encoding, string> = { base64: "Base64", base64url: "Base64 URL", url: "URL", hex: "Hex" };
const ways = computed(() => (["encode", "decode"] as const).map((value) => ({ value, label: t(`tools.encode.${value}`) })));
const formats = ENCODINGS.map((value) => ({ value, label: NAMES[value] }));
const result = computed(() => (way.value === "encode" ? encodeSafe(text.value) : decode(text.value, format.value)));
/** Half of an emoji cannot be written in a URL. */
function encodeSafe(value: string) {
  try {
    return encode(value, format.value);
  } catch {
    return null;
  }
}
</script>
<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-wrap items-center gap-x-6 gap-y-2">
      <ToolChoice v-model="way" :label="t('tools.encode.way')" :options="ways" />
      <ToolChoice v-model="format" :label="t('tools.encode.format')" :options="formats" />
    </div>
    <ToolInput v-model="text" :label="t('tools.text')" :rows="5" :error="result === null ? t('tools.encode.invalid', { format: NAMES[format] }) : null" />
    <ToolOutput v-if="text && result !== null" block :label="t('tools.result')" :value="result" />
  </div>
</template>
