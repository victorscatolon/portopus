<script setup lang="ts">
import { Bookmark, Bug, Check, CopyCheck, Sparkles, Square, Zap } from "@lucide/vue";
import { computed } from "vue";
import { typeKind } from "@/lib/boards/cards";
/** The type of a card, as a small coloured square. */
const props = defineProps<{ name: string }>();
const LOOKS = {
  bug: { icon: Bug, tone: "var(--danger)" }, story: { icon: Bookmark, tone: "var(--tag-green)" }, epic: { icon: Zap, tone: "var(--tag-indigo)" }, feature: { icon: Sparkles, tone: "var(--tag-cyan)" },
  subtask: { icon: CopyCheck, tone: "var(--tag-blue)" }, task: { icon: Check, tone: "var(--tag-blue)" }, other: { icon: Square, tone: "var(--tag-slate)" },
};
const look = computed(() => LOOKS[typeKind(props.name)]);
</script>
<template><span class="grid size-4 shrink-0 place-items-center rounded-[4px] text-bg" :style="{ background: look.tone }" :title="name"><component :is="look.icon" :size="11" :stroke-width="2.75" aria-hidden="true" /><span class="sr-only">{{ name }}</span></span></template>
