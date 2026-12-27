<script setup lang="ts">
import { CircleCheck, CircleDot, GitMerge, GitPullRequest, GitPullRequestClosed, GitPullRequestDraft } from "@lucide/vue";
import { computed } from "vue";
import { useI18n } from "vue-i18n";

/** Open, merged or closed, by shape and colour. As a pill, also by name. */
const props = defineProps<{ of: "pull" | "issue"; state: "open" | "merged" | "closed"; draft?: boolean; pill?: boolean }>();
const { t } = useI18n();
const look = computed(() => {
  if (props.of === "issue") return props.state === "open" ? { icon: CircleDot, tone: "var(--live)" } : { icon: CircleCheck, tone: "var(--tag-indigo)" };
  if (props.state === "merged") return { icon: GitMerge, tone: "var(--tag-indigo)" };
  if (props.state === "closed") return { icon: GitPullRequestClosed, tone: "var(--danger)" };
  return props.draft ? { icon: GitPullRequestDraft, tone: "var(--muted)" } : { icon: GitPullRequest, tone: "var(--live)" };
});
const label = computed(() => (props.of === "issue" ? t(props.state === "open" ? "forge.issue.open" : "forge.issue.closed") : t(props.draft && props.state === "open" ? "forge.pull.draft" : `forge.is.${props.state}`)));
</script>
<template>
  <span v-if="pill" class="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-bg" :style="{ background: look.tone }"><component :is="look.icon" :size="15" aria-hidden="true" /><span>{{ label }}</span></span>
  <span v-else class="inline-flex shrink-0" :style="{ color: look.tone }"><component :is="look.icon" :size="16" aria-hidden="true" /><span class="sr-only">{{ label }}</span></span>
</template>
