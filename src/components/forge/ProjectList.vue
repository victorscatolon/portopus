<script setup lang="ts">
import { FolderGit2, GitBranch, Star } from "@lucide/vue";
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import UiSearch from "@/components/ui/UiSearch.vue";
import type { ForgeAccount } from "@/ipc/bindings/ForgeAccount";
import type { ForgeProject } from "@/ipc/bindings/ForgeProject";
import { forgeProjects } from "@/ipc/commands";
import { usePages } from "@/lib/forge/pages";
import { timeAgo } from "@/lib/observe/explore-rows";
import PagedList from "./PagedList.vue";

/** Use a `key`: the account does not change. */
const props = defineProps<{ account: ForgeAccount; visible: boolean }>();
const emit = defineEmits<{ open: [project: ForgeProject] }>();
const { t } = useI18n();
const text = ref("");
const { items, error, at, busy, refresh } = usePages(async (_cursor, connect, opId) => ({ items: await forgeProjects(props.account.id, text.value.trim(), connect, opId), next: null }), { fields: [], typed: [text], visible: () => props.visible });
/** The starred ones first, each part by the last activity. */
const sorted = computed(() => [...(items.value ?? [])].sort((a, b) => Number(b.starred) - Number(a.starred)));
defineExpose({ refresh });
</script>
<template>
  <div class="mb-3 flex"><UiSearch v-model="text" class="max-w-none!" :label="t('forge.project.search')" /></div>
  <PagedList :account="account" :error="error" :at="items && at" :busy="busy" :count="items?.length ?? null" :empty="t('forge.project.none')" @retry="refresh">
    <li v-for="p in sorted" :key="p.path">
      <button type="button" class="list-line group" @click="emit('open', p)">
        <FolderGit2 :size="16" class="mt-0.5 shrink-0 text-muted" aria-hidden="true" />
        <span class="min-w-0 flex-1"><span class="flex items-center gap-1.5 text-base"><span class="truncate font-semibold group-hover:text-accent">{{ p.path }}</span><template v-if="p.starred"><Star :size="12" class="shrink-0 text-faint" fill="currentColor" aria-hidden="true" /><span class="sr-only">{{ t("forge.project.starred") }}</span></template></span><span class="mt-0.5 flex items-center gap-1 text-xs text-muted"><GitBranch :size="12" aria-hidden="true" />{{ p.defaultBranch }}</span></span>
        <span v-if="p.updatedAt" class="mt-0.5 shrink-0 text-xs text-muted">{{ timeAgo(p.updatedAt) }}</span>
      </button>
    </li>
  </PagedList>
</template>
