<script setup lang="ts">
import { GitMerge, GitPullRequest, GitPullRequestClosed } from "@lucide/vue";
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import UiSearch from "@/components/ui/UiSearch.vue";
import UiSelect from "@/components/ui/UiSelect.vue";
import type { ForgeAccount } from "@/ipc/bindings/ForgeAccount";
import type { PullRole } from "@/ipc/bindings/PullRole";
import type { PullState } from "@/ipc/bindings/PullState";
import { forgePulls } from "@/ipc/commands";
import { usePages } from "@/lib/forge/pages";
import PagedList from "./PagedList.vue";
import PullRow from "./PullRow.vue";
import StateTabs from "./StateTabs.vue";

/** The pulls of one account, or of one of its projects. Use a `key`: neither changes. */
const props = defineProps<{ account: ForgeAccount; visible: boolean; project?: string }>();
const { t } = useI18n();
const role = ref<PullRole>(props.project ? "any" : "author");
const state = ref<PullState>("open");
const text = ref("");
const typed = ref("");
const roles = computed(() => (["author", "reviewer", "assignee", "any"] as const).map((value) => ({ value, label: t(`forge.role.${value}`) })));
const ICONS = { open: GitPullRequest, merged: GitMerge, closed: GitPullRequestClosed };
const states = computed(() => (["open", "merged", "closed"] as const).map((value) => ({ value, label: t(`forge.state.${value}`), icon: ICONS[value] })));
const { items, next, error, at, busy, refresh, more } = usePages(
  (cursor, connect, opId) => forgePulls(props.account.id, { role: role.value, state: state.value, project: props.project ?? (typed.value.trim() || null), text: text.value.trim(), cursor }, connect, opId),
  { fields: [role, state], typed: [text, typed], visible: () => props.visible },
);
/** What the service did not send yet is a plus sign. */
const total = computed(() => (items.value ? `${items.value.length}${next.value ? "+" : ""}` : undefined));
defineExpose({ refresh });
</script>
<template>
  <div class="mb-3 flex flex-wrap items-center gap-2">
    <UiSearch v-model="text" class="max-w-none!" :label="t('forge.pull.search')" />
    <input v-if="!project" v-model="typed" type="text" class="field w-56! font-mono @max-lg:w-full!" spellcheck="false" autocomplete="off" :placeholder="t('forge.pull.project')" :aria-label="t('forge.pull.project')" />
  </div>
  <PagedList :account="account" :error="error" :at="items && at" :busy="busy" :count="items?.length ?? null" :next="next" @retry="refresh" @more="more">
    <template #head>
      <StateTabs v-model="state" :items="states" :label="t('forge.state.label')" :count="total" />
      <UiSelect v-model="role" class="w-auto!" quiet :options="roles" :label="t('forge.role.label')" />
    </template>
    <PullRow v-for="p in items" :key="`${p.reference.project}!${p.reference.number}`" :pull="p" :account="account" :inside="!!project" />
  </PagedList>
</template>
