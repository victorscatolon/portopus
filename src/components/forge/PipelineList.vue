<script setup lang="ts">
import { useI18n } from "vue-i18n";
import type { ForgeAccount } from "@/ipc/bindings/ForgeAccount";
import type { PipelineSummary } from "@/ipc/bindings/PipelineSummary";
import { forgePipelines } from "@/ipc/commands";
import { usePages } from "@/lib/forge/pages";
import { timeAgo } from "@/lib/observe/explore-rows";
import PagedList from "./PagedList.vue";
import RunMark from "./RunMark.vue";

/** The last pipelines of a project. Use a `key`: neither the account nor the project changes. */
const props = defineProps<{ account: ForgeAccount; project: string; visible: boolean }>();
const emit = defineEmits<{ open: [pipeline: PipelineSummary] }>();
const { t } = useI18n();
const { items, error, at, busy, refresh } = usePages(async (_cursor, connect, opId) => ({ items: await forgePipelines(props.account.id, props.project, connect, opId), next: null }), { fields: [], typed: [], visible: () => props.visible });
defineExpose({ refresh });
</script>
<template>
  <PagedList :account="account" :error="error" :at="items && at" :busy="busy" :count="items?.length ?? null" :empty="t('forge.project.noPipelines')" @retry="refresh">
    <li v-for="p in items" :key="p.reference.id">
      <button type="button" class="list-line group" @click="emit('open', p)">
        <RunMark class="mt-0.5" :state="p.state" />
        <span class="min-w-0 flex-1"><span v-if="p.title" class="block text-base font-semibold [overflow-wrap:anywhere] group-hover:text-accent">{{ p.title }}</span><span class="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-muted">{{ t(`forge.run.${p.state}`) }} · <span class="font-mono">{{ p.sha.slice(0, 8) }}</span><span class="ref">{{ p.branch }}</span></span></span>
        <span class="mt-0.5 shrink-0 text-xs text-muted">{{ timeAgo(p.createdAt) }}</span>
      </button>
    </li>
  </PagedList>
</template>
