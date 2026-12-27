<script setup lang="ts">
import { ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { hash, HASHES } from "@/lib/tools/hash";
import ToolInput from "./ToolInput.vue";
import ToolOutput from "./ToolOutput.vue";
const { t } = useI18n();
const text = ref("");
const results = ref<string[]>([]);
let turn = 0;
watch(text, async (value) => {
  const mine = ++turn;
  const all = value ? await Promise.all(HASHES.map((name) => hash(value, name))) : [];
  if (mine === turn) results.value = all;
});
</script>
<template>
  <div class="flex flex-col gap-4">
    <ToolInput v-model="text" :label="t('tools.text')" :rows="4" />
    <div v-if="results.length" class="flex flex-col gap-2">
      <ToolOutput v-for="(name, i) in HASHES" :key="name" :label="name" :value="results[i]" />
      <p class="text-xs text-faint">{{ t("tools.hash.notPasswords") }}</p>
    </div>
  </div>
</template>
