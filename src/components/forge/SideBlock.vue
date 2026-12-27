<script setup lang="ts">
/** One subject of the column at the side of a pull or issue. */
defineProps<{ title: string }>();
</script>
<template>
  <section class="border-b border-line py-3 first:pt-0 last:border-b-0" :aria-label="title">
    <h2 class="mb-1.5 text-xs font-semibold text-muted">{{ title }}</h2>
    <slot />
  </section>
</template>
