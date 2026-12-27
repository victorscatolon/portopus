<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import UiError from "@/components/ui/UiError.vue";
import type { CardChild } from "@/ipc/bindings/CardChild";
import { boardChildAdd } from "@/ipc/commands";
import { useSubmit } from "@/lib/use-form";

const children = defineModel<CardChild[]>({ required: true });
const props = defineProps<{ accountId: string; boardId: string; cardId: string }>();
const emit = defineEmits<{ open: [child: CardChild] }>();
const { t } = useI18n();
const { busy, error, submit } = useSubmit();
const title = ref("");
const done = computed(() => children.value.filter((c) => c.status.category === "done").length);
const add = () => {
  if (!title.value.trim()) return;
  void submit(async () => {
    const child = await boardChildAdd(props.accountId, props.boardId, props.cardId, title.value);
    children.value = [...children.value, child];
    title.value = "";
  });
};
</script>
<template>
  <section class="mt-5" :aria-label="t('boards.card.children')">
    <h3 class="mb-1.5 flex items-center gap-2 font-semibold">{{ t("boards.card.children") }}<span v-if="children.length" class="text-xs font-normal tabular-nums text-muted">{{ done }}/{{ children.length }}</span></h3>
    <div v-if="children.length" class="mb-2 h-1.5 overflow-hidden rounded-full bg-hover" aria-hidden="true"><div class="h-full rounded-full bg-live" :style="{ width: `${(done / children.length) * 100}%` }" /></div>
    <ul v-if="children.length" class="box mb-2 rounded-md!">
      <li v-for="c in children" :key="c.id" class="border-line [&+li]:border-t">
        <button type="button" class="flex min-h-9 w-full items-center gap-2 px-3 text-left hover:bg-hover" @click="emit('open', c)">
          <span class="shrink-0 text-xs font-medium text-muted" :class="c.status.category === 'done' && 'line-through'">{{ c.key }}</span><span class="min-w-0 flex-1 truncate">{{ c.title }}</span><span class="status-tag shrink-0" :class="`tone-${c.status.category}`">{{ c.status.name }}</span>
        </button>
      </li>
    </ul>
    <form class="flex gap-2" @submit.prevent="add"><input v-model="title" type="text" class="field" autocomplete="off" :readonly="busy" :aria-label="t('boards.card.childNew')" :placeholder="t('boards.card.childNew')" @keydown.esc.stop /><button type="submit" class="btn" :disabled="busy || !title.trim()">{{ t("common.add") }}</button></form>
    <UiError v-if="error" class="mt-2" :error="error" inline />
  </section>
</template>
