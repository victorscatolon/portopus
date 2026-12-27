<script setup lang="ts">
/** A group of the deck: where it is, how many it has and its cards. */
defineProps<{ path: string[]; title: string; color?: string | null; count: number }>();
</script>
<template>
  <section class="mb-7 last:mb-0">
    <h2 class="mb-2.5 flex items-center gap-2 font-display text-lg">
      <span v-if="color" class="size-2.5 shrink-0 rounded-full" :style="{ background: color }" aria-hidden="true" />
      <template v-if="path.length">
        <template v-for="(p, i) in path" :key="i"><span v-if="i" class="text-faint" aria-hidden="true">/</span><span :class="i < path.length - 1 && 'text-muted'">{{ p }}</span></template>
      </template>
      <template v-else>{{ title }}</template>
      <span class="font-sans text-xs font-normal tabular-nums text-faint">{{ count }}</span>
    </h2>
    <div class="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-3"><slot /></div>
  </section>
</template>
