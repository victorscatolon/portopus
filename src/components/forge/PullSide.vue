<script setup lang="ts">
import { CircleDashed, CircleCheck, CircleAlert, MessageSquare } from "@lucide/vue";
import { useI18n } from "vue-i18n";
import UiAvatar from "@/components/ui/UiAvatar.vue";
import UiTag from "@/components/ui/UiTag.vue";
import type { PullDetail } from "@/ipc/bindings/PullDetail";
import { vTip } from "@/lib/tooltip";
import SideBlock from "./SideBlock.vue";

defineProps<{ detail: PullDetail }>();
const { t } = useI18n();
const REVIEWS = { pending: { icon: CircleDashed, tone: "text-muted" }, commented: { icon: MessageSquare, tone: "text-muted" }, approved: { icon: CircleCheck, tone: "text-live" }, changesRequested: { icon: CircleAlert, tone: "text-danger" } };
</script>
<template>
  <SideBlock :title="t('forge.newPull.reviewers')">
    <ul v-if="detail.summary.reviewers.length" class="flex flex-col gap-1.5">
      <li v-for="r in detail.summary.reviewers" :key="r.user.username" class="flex items-center gap-2"><UiAvatar :name="r.user.name || r.user.username" :size="20" /><span class="min-w-0 flex-1 truncate">{{ r.user.name || r.user.username }}</span><span v-tip="t(`forge.review.${r.state}`)" class="shrink-0" :class="REVIEWS[r.state].tone"><component :is="REVIEWS[r.state].icon" :size="15" aria-hidden="true" /><span class="sr-only">{{ t(`forge.review.${r.state}`) }}</span></span></li>
    </ul>
    <p v-else class="text-muted">{{ t("forge.issue.nobody") }}</p>
  </SideBlock>
  <SideBlock :title="t('forge.issue.assignees')">
    <ul v-if="detail.assignees.length" class="flex flex-col gap-1.5"><li v-for="a in detail.assignees" :key="a.username" class="flex items-center gap-2"><UiAvatar :name="a.name || a.username" :size="20" /><span class="min-w-0 truncate">{{ a.name || a.username }}</span></li></ul>
    <p v-else class="text-muted">{{ t("forge.issue.nobody") }}</p>
  </SideBlock>
  <SideBlock :title="t('forge.issue.labels')">
    <p v-if="detail.summary.labels.length" class="flex flex-wrap gap-1"><UiTag v-for="l in detail.summary.labels" :key="l.name" :name="l.name" :color="l.color" /></p>
    <p v-else class="text-muted">{{ t("forge.issue.noLabels") }}</p>
  </SideBlock>
</template>
