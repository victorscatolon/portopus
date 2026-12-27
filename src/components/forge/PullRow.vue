<script setup lang="ts">
import { MessageSquare, TriangleAlert } from "@lucide/vue";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import UiAvatar from "@/components/ui/UiAvatar.vue";
import UiTag from "@/components/ui/UiTag.vue";
import type { ForgeAccount } from "@/ipc/bindings/ForgeAccount";
import type { PullSummary } from "@/ipc/bindings/PullSummary";
import { numberOf, openPullOf, reviewOf } from "@/lib/forge/pulls";
import { formatDate } from "@/lib/format";
import { timeAgo } from "@/lib/observe/explore-rows";
import { vTip } from "@/lib/tooltip";
import RunMark from "./RunMark.vue";
import StateMark from "./StateMark.vue";

const props = defineProps<{ pull: PullSummary; account: ForgeAccount; /** With several accounts, says which one. */ named?: boolean; /** The project is already on the screen. */ inside?: boolean }>();
const { t } = useI18n();
const review = computed(() => reviewOf(props.pull));
const people = computed(() => props.pull.reviewers.map((r) => r.user.name || r.user.username));
</script>
<template>
  <li>
    <button type="button" class="list-line group" @click="openPullOf(account.id, pull)">
      <StateMark class="mt-0.5" of="pull" :state="pull.state" :draft="pull.draft" />
      <span class="min-w-0 flex-1">
        <span class="block text-base [overflow-wrap:anywhere]">
          <span v-if="!inside" class="mr-1.5 text-muted">{{ pull.reference.project }}</span><span class="font-semibold group-hover:text-accent">{{ pull.title }}</span>
          <RunMark v-if="pull.pipeline" class="ml-1.5 align-[-2px]" :state="pull.pipeline" />
          <UiTag v-for="l in pull.labels" :key="l.name" class="ml-1.5" :name="l.name" :color="l.color" />
        </span>
        <span class="mt-0.5 block text-xs text-muted">
          <span>{{ numberOf(account.kind, pull.reference.number) }} {{ t("forge.pull.opened", { when: timeAgo(pull.createdAt), name: pull.author.name || pull.author.username }) }}</span>
          <template v-if="named"> · {{ account.name }}</template>
          <template v-if="pull.draft"> · {{ t("forge.pull.draft") }}</template>
          <template v-else-if="review && pull.state === 'open'"> · {{ t(`forge.pull.review.${review}`) }}</template>
          <span v-if="pull.conflicts" class="ml-1.5 inline-flex items-center gap-1 align-bottom text-danger"><TriangleAlert :size="12" aria-hidden="true" />{{ t("forge.pull.conflicts") }}</span>
        </span>
      </span>
      <span class="flex shrink-0 items-center gap-3 @max-lg:hidden">
        <span v-if="people.length" v-tip="`${t('forge.newPull.reviewers')}: ${people.join(', ')}`" class="flex -space-x-1.5"><UiAvatar v-for="name in people.slice(0, 3)" :key="name" class="ring-2 ring-raised" :name="name" :size="20" /></span>
        <span class="flex w-9 items-center gap-1 text-xs tabular-nums text-muted"><template v-if="pull.comments"><MessageSquare :size="14" aria-hidden="true" /><span class="sr-only">{{ t("forge.pull.comments") }}</span>{{ pull.comments }}</template></span>
        <time v-tip="{ text: formatDate(pull.updatedAt) }" class="w-20 text-right text-xs text-muted" :datetime="new Date(pull.updatedAt).toISOString()">{{ timeAgo(pull.updatedAt) }}</time>
      </span>
    </button>
  </li>
</template>
