<script setup lang="ts">
import { onBeforeUnmount, shallowRef } from "vue";
import { useI18n } from "vue-i18n";
import UiAvatar from "@/components/ui/UiAvatar.vue";
import UiError from "@/components/ui/UiError.vue";
import UiSpinner from "@/components/ui/UiSpinner.vue";
import type { AppError } from "@/ipc/bindings/AppError";
import type { CardFieldChange } from "@/ipc/bindings/CardFieldChange";
import type { CardHistory } from "@/ipc/bindings/CardHistory";
import { boardHistory, opCancel } from "@/ipc/commands";
import { toAppError } from "@/lib/errors";
import { formatDate, formatDay } from "@/lib/format";
import { newId } from "@/lib/layout";

/** Only drawn, and so only read, when it is chosen: most of the time nobody looks at it. */
const props = defineProps<{ accountId: string; boardId: string; cardId: string }>();
const { t } = useI18n();
const history = shallowRef<CardHistory | null>(null);
const error = shallowRef<AppError | null>(null);
let current: string | null = null;

function cancel() {
  if (current) void opCancel(current).catch(() => undefined);
  current = null;
}
async function load() {
  cancel();
  const mine = (current = newId());
  error.value = null;
  try {
    const found = await boardHistory(props.accountId, props.boardId, props.cardId, mine);
    if (current === mine) history.value = found;
  } catch (e) {
    if (current === mine) error.value = toAppError(e);
  }
}
void load();
const nameOf = (c: CardFieldChange) => (c.kind === "other" ? c.name : t(`boards.history.${c.kind}`));
const shown = (c: CardFieldChange, value: string) => (value ? (c.kind === "due" && /^\d{4}-\d\d-\d\d$/.test(value) ? formatDay(value) : value) : "–");
onBeforeUnmount(cancel);
</script>
<template>
  <div>
    <UiError v-if="error" :error="error" inline @retry="load" />
    <p v-else-if="!history" role="status" class="flex items-center gap-2 text-muted"><UiSpinner :size="13" />{{ t("common.loading") }}</p>
    <p v-else-if="!history.events.length" class="text-muted">{{ t("boards.card.noHistory") }}</p>
    <ul v-else class="flex flex-col gap-3">
      <li v-for="e in history.events" :key="e.id" class="flex gap-2.5">
        <UiAvatar :name="e.author.name || t('boards.history.unknown')" />
        <div class="min-w-0 flex-1">
          <p class="text-xs text-muted"><span class="font-semibold text-text">{{ e.author.name || t("boards.history.unknown") }}</span> · {{ formatDate(e.atMs) }}</p>
          <p v-for="(c, i) in e.changes" :key="i" class="[overflow-wrap:anywhere]">{{ nameOf(c) }}<template v-if="c.kind === 'created'">{{ c.to && `: ${c.to}` }}</template><template v-else-if="c.from || c.to">: {{ shown(c, c.from) }} → {{ shown(c, c.to) }}</template></p>
        </div>
      </li>
    </ul>
    <p v-if="history?.more" class="mt-2 text-xs text-muted">{{ t("boards.card.moreHistory") }}</p>
  </div>
</template>
