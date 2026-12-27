<script setup lang="ts" generic="T extends string">
const model = defineModel<T>({ required: true });
defineProps<{ label: string; options: { value: T; label: string }[] }>();
</script>
<template>
  <div role="group" class="flex flex-wrap gap-0.5" :aria-label="label">
    <button v-for="o in options" :key="o.value" type="button" class="seg" :aria-pressed="o.value === model" @click="model = o.value">{{ o.label }}</button>
  </div>
</template>
