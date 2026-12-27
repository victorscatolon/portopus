<script setup lang="ts">
import { ChevronDown, ChevronsDown, ChevronsUp, ChevronUp, Equal } from "@lucide/vue";
import { computed } from "vue";
import { priorityKind } from "@/lib/boards/cards";
/** How urgent a card is. One with a name of its own is said by the name. */
const props = defineProps<{ name: string }>();
const LOOKS = {
  highest: { icon: ChevronsUp, tone: "var(--danger)" }, high: { icon: ChevronUp, tone: "var(--danger)" }, medium: { icon: Equal, tone: "var(--tag-olive)" }, low: { icon: ChevronDown, tone: "var(--tag-blue)" }, lowest: { icon: ChevronsDown, tone: "var(--tag-blue)" },
};
const look = computed(() => {
  const kind = priorityKind(props.name);
  return kind && LOOKS[kind];
});
</script>
<template>
  <span v-if="look" class="inline-flex shrink-0" :style="{ color: look.tone }" :title="name"><component :is="look.icon" :size="16" :stroke-width="2.5" aria-hidden="true" /><span class="sr-only">{{ name }}</span></span>
  <span v-else class="max-w-20 truncate text-xs text-muted">{{ name }}</span>
</template>
