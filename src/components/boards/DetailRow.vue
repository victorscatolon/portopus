<script setup lang="ts">
import { useId } from "vue";
/** A field of a card: its name at the left and what it has at the right. */
defineProps<{ label: string }>();
const id = useId();
</script>
<template>
  <div class="grid grid-cols-[104px_minmax(0,1fr)] items-start gap-x-2">
    <label :for="id" class="py-[5px] text-muted touch:py-[11px]">{{ label }}</label>
    <slot :id="id" />
  </div>
</template>
