<script setup lang="ts" generic="K extends string">
import type { Component } from "vue";
/** The states a list can show, over its rows. */
const model = defineModel<K>({ required: true });
defineProps<{ items: { value: K; label: string; icon: Component }[]; label: string; /** How many the chosen one has, once known. */ count?: string }>();
</script>
<template>
  <div role="group" :aria-label="label" class="flex items-center gap-4">
    <button v-for="i in items" :key="i.value" type="button" class="flex h-7 items-center gap-1.5 whitespace-nowrap" :class="i.value === model ? 'font-semibold text-text' : 'text-muted hover:text-text'" :aria-pressed="i.value === model" @click="model = i.value"><component :is="i.icon" :size="15" aria-hidden="true" />{{ i.label }}<span v-if="count && i.value === model" class="rounded-full bg-hover px-1.5 text-xs font-medium tabular-nums">{{ count }}</span></button>
  </div>
</template>
