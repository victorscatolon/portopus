<script setup lang="ts">
import { computed } from "vue";
import { labelColor } from "@/lib/boards/cards";
/** A label of the tool, in the closest colour of the theme. */
const props = defineProps<{ name: string; color: string | null }>();
const style = computed(() => {
  const tone = labelColor(props.color) ?? "var(--tag-slate)";
  return { background: `color-mix(in srgb, ${tone} 16%, transparent)`, borderColor: `color-mix(in srgb, ${tone} 45%, transparent)` };
});
</script>
<template><span class="inline-block max-w-full truncate rounded-full border px-[7px] align-middle text-2xs font-medium leading-4 text-text" :style="style">{{ name }}</span></template>
