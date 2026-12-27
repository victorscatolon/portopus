<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import UiField from "@/components/ui/UiField.vue";
import { formatJson } from "@/lib/api/format";
import { fullMoment } from "@/lib/observe/explore-rows";
import { canCheck, checkSecret, jwtState, readJwt } from "@/lib/tools/jwt";
import { fromNow } from "@/lib/tools/time";
import ToolInput from "./ToolInput.vue";
import ToolOutput from "./ToolOutput.vue";
const { t, locale } = useI18n();
const text = ref("");
const secret = ref("");
const signed = ref<boolean | null>(null);
const read = computed(() => (text.value.trim() ? readJwt(text.value) : null));
const jwt = computed(() => (read.value && typeof read.value === "object" ? read.value : null));
const error = computed(() => (typeof read.value === "string" ? t(`tools.jwt.problem.${read.value}`) : null));
const state = computed(() => jwt.value && jwtState(jwt.value.claims));
const dates = computed(() => (["iat", "nbf", "exp"] as const).flatMap((name) => {
  const at = jwt.value?.claims[name];
  // Outside of what a date can hold there is nothing to show.
  return typeof at === "number" && Math.abs(at) < 8.64e12 ? [{ name, at: at * 1000 }] : [];
}));
let turn = 0;
watch([jwt, secret], async () => {
  const mine = ++turn;
  signed.value = null;
  if (!jwt.value || !secret.value || !canCheck(jwt.value)) return;
  const ok = await checkSecret(jwt.value, secret.value);
  if (mine === turn) signed.value = ok;
});
</script>
<template>
  <div class="flex flex-col gap-4">
    <ToolInput v-model="text" :label="t('tools.jwt.token')" :rows="5" :error="error" placeholder="eyJhbGciOi..." />
    <template v-if="jwt && state">
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span class="rounded-full px-2.5 py-0.5 text-xs font-semibold" :class="state === 'expired' || state === 'early' ? 'bg-danger-soft text-danger' : state === 'valid' ? 'bg-live-soft text-live' : 'bg-hover'">{{ t(`tools.jwt.state.${state}`) }}</span>
        <dl class="contents">
          <div v-for="d in dates" :key="d.name" class="flex flex-wrap gap-x-1.5"><dt class="text-muted">{{ t(`tools.jwt.${d.name}`) }}</dt><dd class="tabular-nums" :title="fullMoment(d.at)">{{ fullMoment(d.at) }} <span class="text-faint">({{ fromNow(d.at, locale) }})</span></dd></div>
        </dl>
      </div>
      <ToolOutput block :label="t('tools.jwt.header')" :value="formatJson(jwt.header) ?? jwt.header" />
      <ToolOutput block :label="t('tools.jwt.payload')" :value="formatJson(jwt.payload) ?? jwt.payload" />
      <UiField v-if="canCheck(jwt)" v-slot="{ id }" :label="t('tools.jwt.secret', { algorithm: jwt.algorithm })" optional class="max-w-96"><input :id="id" v-model="secret" type="password" class="field font-mono" autocomplete="off" /></UiField>
      <p role="status" :class="signed === null ? 'text-muted' : signed ? 'font-medium text-live' : 'font-medium text-danger'">{{ signed === null ? t("tools.jwt.unchecked") : t(signed ? "tools.jwt.signed" : "tools.jwt.notSigned") }}</p>
    </template>
  </div>
</template>
