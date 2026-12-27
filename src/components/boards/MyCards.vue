<script setup lang="ts">
import { CalendarClock, CircleCheck, Flag } from "@lucide/vue";
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import UiEmpty from "@/components/ui/UiEmpty.vue";
import UiSearch from "@/components/ui/UiSearch.vue";
import UiSelect from "@/components/ui/UiSelect.vue";
import UiSpinner from "@/components/ui/UiSpinner.vue";
import ViewSection from "@/components/ViewSection.vue";
import { isLate, matches, noFilter, priorityKind } from "@/lib/boards/cards";
import { cardKey, groupCards, GROUPINGS, openFound, type Grouping, type MyCard } from "@/lib/boards/found";
import { formatDay } from "@/lib/format";
import { byOrder } from "@/lib/order";
import { useBoardNews } from "@/stores/board-news";
import { useEntities } from "@/stores/entities";
import { useUi } from "@/stores/ui";
import AccountErrors from "./AccountErrors.vue";
import PriorityIcon from "./PriorityIcon.vue";
import TypeIcon from "./TypeIcon.vue";

/** Everything assigned to the user, from all the accounts. */
const { t } = useI18n();
const store = useBoardNews();
const entities = useEntities();
const ui = useUi();
const GROUPING = "boards.grouping";
const saved = localStorage.getItem(GROUPING);
const by = ref<Grouping>(GROUPINGS.find((g) => g === saved) ?? "account");
watch(by, (now) => localStorage.setItem(GROUPING, now));
const options = computed(() => GROUPINGS.map((value) => ({ value, label: t(`boards.mine.by.${value}`) })));
const text = ref("");
const accounts = computed(() => [...entities.lists.boardAccount].sort(byOrder));
const nameOf = (id: string) => accounts.value.find((a) => a.id === id)?.name ?? "";
const shown = computed(() => (text.value.trim() ? store.cards.filter((c) => matches(c.card, { ...noFilter(), text: text.value }, null)) : store.cards));
const groups = computed(() => groupCards(shown.value, by.value, accounts.value.map((a) => a.id)));
const titleOf = (id: string) => (by.value === "account" ? nameOf(id) : t(`boards.mine.${by.value}.${id}`));
const about = (c: MyCard) => [by.value !== "account" && accounts.value.length > 1 && nameOf(c.accountId), c.place].filter(Boolean).join(" · ");
const open = (c: MyCard) => void openFound(c).catch(ui.fail);
</script>
<template>
  <AccountErrors />
  <div v-if="store.cards.length" class="mb-4 flex flex-wrap items-center gap-2">
    <UiSearch v-model="text" class="max-w-60" :label="t('boards.board.search')" />
    <UiSelect v-model="by" class="w-auto! min-w-36" :options="options" :label="t('boards.mine.group')" />
  </div>
  <p v-if="store.truncated.length" role="status" class="mb-3 text-xs text-muted">{{ t("boards.mine.truncated", { names: store.truncated.map(nameOf).join(", ") }) }}</p>
  <ViewSection v-for="g in groups" :key="g.id" :title="titleOf(g.id)">
    <ul class="list-card tight">
      <li v-for="c in g.cards" :key="cardKey(c)">
        <button type="button" class="list-line group items-center!" @click="open(c)">
          <TypeIcon v-if="c.card.cardType" :name="c.card.cardType.name" />
          <span class="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">
            <span v-if="c.card.key" class="shrink-0 text-xs font-medium text-muted">{{ c.card.key }}</span>
            <span class="min-w-0 font-medium group-hover:text-accent @lg:truncate">{{ c.card.title }}</span>
            <span v-if="about(c)" class="min-w-0 truncate text-xs text-muted">{{ about(c) }}</span>
          </span>
          <span v-if="c.card.flagged" class="flex shrink-0 text-danger" :title="t('boards.card.flagged')"><Flag :size="14" fill="currentColor" aria-hidden="true" /><span class="sr-only">{{ t("boards.card.flagged") }}</span></span>
          <span v-if="c.card.due" class="flex shrink-0 items-center gap-1 text-xs tabular-nums" :class="isLate(c.card) ? 'font-medium text-danger' : 'text-muted'"><CalendarClock :size="13" aria-hidden="true" /><span class="sr-only">{{ t(isLate(c.card) ? "boards.card.late" : "boards.card.due", { date: "" }) }}</span>{{ formatDay(c.card.due) }}</span>
          <span class="w-28 shrink-0 text-right @max-lg:hidden"><span class="status-tag align-middle" :class="`tone-${c.card.status.category}`">{{ c.card.status.name }}</span></span>
          <span class="grid w-4 shrink-0 place-items-center @max-lg:hidden"><PriorityIcon v-if="c.card.priority && priorityKind(c.card.priority.name)" :name="c.card.priority.name" /></span>
        </button>
      </li>
    </ul>
  </ViewSection>
  <p v-if="store.waiting" role="status" class="flex items-center gap-2 py-6 text-muted"><UiSpinner />{{ t("common.loading") }}</p>
  <p v-else-if="store.cards.length && !shown.length" class="py-6 text-muted">{{ t("boards.mine.noMatch") }}</p>
  <UiEmpty v-else-if="!store.cards.length && accounts.some((a) => !store.errorOf(a.id))" :icon="CircleCheck" :title="t('boards.mine.none')" :body="t('boards.mine.noneBody')" />
</template>
