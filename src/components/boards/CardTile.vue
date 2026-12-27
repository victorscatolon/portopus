<script setup lang="ts">
import { CalendarClock, Flag } from "@lucide/vue";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import UiAvatar from "@/components/ui/UiAvatar.vue";
import UiSpinner from "@/components/ui/UiSpinner.vue";
import UiTag from "@/components/ui/UiTag.vue";
import type { CardSummary } from "@/ipc/bindings/CardSummary";
import { isLate } from "@/lib/boards/cards";
import { formatDay } from "@/lib/format";
import { vTip } from "@/lib/tooltip";
import PriorityIcon from "./PriorityIcon.vue";
import TypeIcon from "./TypeIcon.vue";

const props = defineProps<{ card: CardSummary; busy: boolean; selected: boolean; dragged: boolean; /** The column has more than one status. */ showStatus: boolean }>();
const { t } = useI18n();
const late = computed(() => isLate(props.card));
const names = computed(() => props.card.assignees.map((a) => a.name).join(", "));
</script>
<template>
  <button
    type="button"
    class="flex w-full flex-col items-start gap-2 rounded-md border p-3 text-left hover:border-edge"
    :class="[card.flagged ? 'border-danger bg-danger-soft' : selected ? 'border-accent bg-raised' : 'border-line bg-raised', dragged && 'opacity-40']"
    :data-card="card.id"
    :aria-current="selected || undefined"
    :aria-busy="busy"
  >
    <span class="line-clamp-3 [overflow-wrap:anywhere]">{{ card.title }}</span>
    <span v-if="card.parent" class="status-tag" :style="{ background: 'color-mix(in srgb, var(--tag-indigo) 22%, var(--raised))' }">{{ card.parent.name }}</span>
    <span v-if="card.labels.length" class="flex max-w-full flex-wrap gap-1"><UiTag v-for="l in card.labels" :key="l.id" :name="l.name || l.color || ''" :color="l.color" /></span>
    <span v-if="card.due" class="inline-flex items-center gap-1 rounded-[5px] border px-1.5 text-xs" :class="late ? 'border-danger font-medium text-danger' : 'border-line text-muted'"><CalendarClock :size="12" aria-hidden="true" /><span class="sr-only">{{ t(late ? "boards.card.late" : "boards.card.due", { date: "" }) }}</span>{{ formatDay(card.due) }}</span>
    <span class="flex min-h-6 w-full items-center gap-1.5 text-xs text-muted">
      <TypeIcon v-if="card.cardType" :name="card.cardType.name" />
      <span v-if="card.key" class="shrink-0 font-medium" :class="card.status.category === 'done' && 'line-through'">{{ card.key }}</span>
      <span v-if="showStatus" class="status-tag min-w-0" :class="`tone-${card.status.category}`">{{ card.status.name }}</span>
      <span class="flex-1" />
      <UiSpinner v-if="busy" :size="12" />
      <span v-if="card.flagged" class="inline-flex shrink-0 text-danger"><Flag :size="14" fill="currentColor" aria-hidden="true" /><span class="sr-only">{{ t("boards.card.flagged") }}</span></span>
      <PriorityIcon v-if="card.priority" :name="card.priority.name" />
      <span v-if="card.assignees.length" v-tip="names" class="flex shrink-0 -space-x-1.5"><span class="sr-only">{{ t("boards.card.assigned", { names }) }}</span><UiAvatar v-for="a in card.assignees.slice(0, 3)" :key="a.id" class="ring-2 ring-raised" :name="a.name" /></span>
    </span>
  </button>
</template>
