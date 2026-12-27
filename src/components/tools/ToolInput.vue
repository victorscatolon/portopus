<script setup lang="ts">
import UiField from "@/components/ui/UiField.vue";
const model = defineModel<string>({ required: true });
defineProps<{ label: string; rows?: number; error?: string | null; placeholder?: string }>();
</script>
<template>
  <UiField v-slot="{ id, invalid, describedby }" :label="label" :error="error">
    <textarea :id="id" v-model="model" class="field font-mono text-xs leading-relaxed" :rows="rows ?? 4" :placeholder="placeholder" spellcheck="false" autocomplete="off" :aria-invalid="invalid" :aria-describedby="describedby" />
  </UiField>
</template>
