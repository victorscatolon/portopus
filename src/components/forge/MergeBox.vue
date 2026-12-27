<script setup lang="ts">
import { CircleAlert, CircleCheck, CircleDashed, GitMerge, MessageSquare } from "@lucide/vue";
import { computed, type Component } from "vue";
import { useI18n } from "vue-i18n";
import type { PullDetail } from "@/ipc/bindings/PullDetail";
import { RUN_ICONS } from "@/lib/forge/pulls";

/** Where an open pull stands, at the end of its conversation. The button to merge goes in the slot. */
const props = defineProps<{ detail: PullDetail }>();
const emit = defineEmits<{ pipeline: [] }>();
const { t } = useI18n();
const pull = computed(() => props.detail.summary);
const ready = computed(() => !props.detail.blockers.length);
interface Line { id: string; icon: Component; tone: "ok" | "bad" | "wait"; title: string; body?: string }
const lines = computed<Line[]>(() => {
  const { detail } = props;
  const { reviewers, pipeline, targetBranch: branch, openThreads } = pull.value;
  const saying = (state: "approved" | "changesRequested") => reviewers.filter((r) => r.state === state).map((r) => r.user.name || r.user.username);
  const asked = saying("changesRequested");
  const approvers = detail.approvedBy.map((u) => u.name || u.username);
  const review: Line = asked.length
    ? { id: "review", icon: CircleAlert, tone: "bad", title: t("forge.pull.review.changes"), body: asked.join(", ") }
    : detail.approvalsLeft
      ? { id: "review", icon: CircleDashed, tone: "wait", title: t("forge.detail.approvalsLeft", { n: detail.approvalsLeft }, detail.approvalsLeft), body: approvers.join(", ") }
      : detail.approvalsRequired || approvers.length
        ? { id: "review", icon: CircleCheck, tone: "ok", title: t("forge.detail.approved"), body: approvers.join(", ") }
        : { id: "review", icon: CircleCheck, tone: "ok", title: t("forge.detail.noApproval") };
  const conflicts: Line = detail.blockers.includes("conflicts") || pull.value.conflicts
    ? { id: "conflicts", icon: CircleAlert, tone: "bad", title: t("forge.detail.conflicts", { branch }) }
    : detail.blockers.includes("checking")
      ? { id: "conflicts", icon: CircleDashed, tone: "wait", title: t("forge.detail.checking", { branch }) }
      : { id: "conflicts", icon: CircleCheck, tone: "ok", title: t("forge.detail.noConflicts", { branch }) };
  return [
    review,
    ...(pipeline ? [{ id: "pipeline", icon: RUN_ICONS[pipeline], tone: pipeline === "failed" ? "bad" as const : pipeline === "success" ? "ok" as const : "wait" as const, title: t(`forge.detail.checks.${pipeline}`) }] : []),
    ...(openThreads ? [{ id: "threads", icon: MessageSquare, tone: "wait" as const, title: t("forge.detail.openThreads", { n: openThreads }, openThreads) }] : []),
    conflicts,
  ];
});
const TONES = { ok: "text-live", bad: "text-danger", wait: "text-muted" };
</script>
<template>
  <li class="relative flex gap-3">
    <span class="grid size-8 shrink-0 place-items-center rounded-[10px] text-bg @max-2xl:hidden" :class="ready ? 'bg-live' : 'bg-muted'" aria-hidden="true"><GitMerge :size="17" /></span>
    <section class="box min-w-0 flex-1" :class="ready && 'border-live'" :aria-label="t('forge.detail.status')">
      <ul>
        <li v-for="l in lines" :key="l.id" class="flex items-center gap-3 border-b border-line px-4 py-2.5">
          <component :is="l.icon" :size="18" class="shrink-0" :class="TONES[l.tone]" aria-hidden="true" />
          <span class="min-w-0 flex-1"><span class="block font-semibold">{{ l.title }}</span><span v-if="l.body" class="block truncate text-xs text-muted">{{ l.body }}</span></span>
          <button v-if="l.id === 'pipeline' && detail.pipeline" type="button" class="btn btn-quiet" @click="emit('pipeline')">{{ t("forge.detail.seePipeline") }}</button>
        </li>
      </ul>
      <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 bg-panel px-4 py-3">
        <p class="min-w-48 flex-1" :class="ready ? 'font-semibold text-live' : 'text-muted'">{{ ready ? t("forge.detail.mergeable") : t("forge.detail.blocked", { why: detail.blockers.map((b) => t(`forge.blocker.${b}`)).join(", ") }) }}</p>
        <slot />
      </div>
    </section>
  </li>
</template>
