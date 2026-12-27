<script setup lang="ts">
import { MessageSquare } from "@lucide/vue";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import UiAvatar from "@/components/ui/UiAvatar.vue";
import UiTag from "@/components/ui/UiTag.vue";
import type { ForgeAccount } from "@/ipc/bindings/ForgeAccount";
import type { IssueSummary } from "@/ipc/bindings/IssueSummary";
import { openIssue } from "@/lib/forge/projects";
import { formatDate } from "@/lib/format";
import { timeAgo } from "@/lib/observe/explore-rows";
import { vTip } from "@/lib/tooltip";
import StateMark from "./StateMark.vue";

const props = defineProps<{ issue: IssueSummary; account: ForgeAccount; /** The project is already on the screen. */ inside?: boolean }>();
const { t } = useI18n();
const people = computed(() => props.issue.assignees.map((a) => a.user.name || a.user.username));
</script>
<template>
  <li>
    <button type="button" class="list-line group" @click="openIssue(account.id, issue.reference, issue.title)">
      <StateMark class="mt-0.5" of="issue" :state="issue.closed ? 'closed' : 'open'" />
      <span class="min-w-0 flex-1">
        <span class="block text-base [overflow-wrap:anywhere]">
          <span v-if="!inside" class="mr-1.5 text-muted">{{ issue.reference.project }}</span><span class="font-semibold group-hover:text-accent">{{ issue.title }}</span>
          <UiTag v-for="l in issue.labels" :key="l.name" class="ml-1.5" :name="l.name" :color="l.color" />
        </span>
        <span class="mt-0.5 block text-xs text-muted">#{{ issue.reference.number }} {{ t("forge.issue.openedBy", { when: timeAgo(issue.createdAt), name: issue.author.name || issue.author.username }) }}</span>
      </span>
      <span class="flex shrink-0 items-center gap-3 @max-lg:hidden">
        <span v-if="people.length" v-tip="`${t('forge.issue.assignees')}: ${people.join(', ')}`" class="flex -space-x-1.5"><UiAvatar v-for="name in people.slice(0, 3)" :key="name" class="ring-2 ring-raised" :name="name" :size="20" /></span>
        <span class="flex w-9 items-center gap-1 text-xs tabular-nums text-muted"><template v-if="issue.comments"><MessageSquare :size="14" aria-hidden="true" /><span class="sr-only">{{ t("forge.pull.comments") }}</span>{{ issue.comments }}</template></span>
        <time v-tip="{ text: formatDate(issue.updatedAt) }" class="w-20 text-right text-xs text-muted" :datetime="new Date(issue.updatedAt).toISOString()">{{ timeAgo(issue.updatedAt) }}</time>
      </span>
    </button>
  </li>
</template>
