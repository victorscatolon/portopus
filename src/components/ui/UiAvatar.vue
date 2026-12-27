<script setup lang="ts">
import { computed } from "vue";
import { initials } from "@/lib/boards/cards";
import { tagOf } from "@/lib/tags";
/** Who someone is, by the letters of the name. The picture is not read: it would tell the site what is being seen. */
const props = withDefaults(defineProps<{ name: string; size?: number }>(), { size: 24 });
const style = computed(() => ({ width: `${props.size}px`, height: `${props.size}px`, fontSize: `${Math.max(9, Math.round(props.size * 0.4))}px`, background: `color-mix(in srgb, ${tagOf(props.name)} 26%, var(--raised))` }));
</script>
<template><span class="grid shrink-0 select-none place-items-center rounded-full font-semibold leading-none text-text" :style="style" aria-hidden="true">{{ initials(name) }}</span></template>
