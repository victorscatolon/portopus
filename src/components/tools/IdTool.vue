<script setup lang="ts">
import { RefreshCw } from "@lucide/vue";
import { ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import UiField from "@/components/ui/UiField.vue";
import { ID_KINDS, makeId, type IdKind } from "@/lib/tools/id";
import ToolChoice from "./ToolChoice.vue";
import ToolOutput from "./ToolOutput.vue";
const { t } = useI18n();
const MAX = 1000;
const NAMES: Record<IdKind, string> = { uuid4: "UUID v4", uuid7: "UUID v7", ulid: "ULID" };
const kinds = ID_KINDS.map((value) => ({ value, label: NAMES[value] }));
const kind = ref<IdKind>("uuid4");
const count = ref(1);
const result = ref("");
const make = () => (result.value = Array.from({ length: Math.min(MAX, Math.max(1, Math.trunc(count.value) || 1)) }, () => makeId(kind.value)).join("\n"));
watch([kind, count], make, { immediate: true });
</script>
<template>
  <div class="flex flex-col gap-4">
    <ToolChoice v-model="kind" :label="t('tools.id.kind')" :options="kinds" />
    <div class="flex items-end gap-2">
      <UiField v-slot="{ id }" class="w-28" :label="t('tools.id.count')"><input :id="id" v-model.number="count" type="number" min="1" :max="MAX" class="field" /></UiField>
      <button type="button" class="btn" @click="make"><RefreshCw :size="13" aria-hidden="true" />{{ t("generator.again") }}</button>
    </div>
    <ToolOutput block :label="NAMES[kind]" :value="result" />
    <p v-if="kind !== 'uuid4'" class="text-xs text-faint">{{ t("tools.id.sorted") }}</p>
  </div>
</template>
