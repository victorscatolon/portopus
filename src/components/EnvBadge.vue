<script setup lang="ts">
import type { Environment } from "@/ipc/bindings/Environment";
defineProps<{ env: Environment }>();
</script>
<template>
  <span
    v-if="env !== 'none'"
    class="shrink-0 rounded-[5px] px-1.5 text-[10px] font-semibold uppercase leading-[15px] tracking-wide"
    :class="env === 'production' ? 'bg-prod-mark text-[#1f1300]' : 'bg-hover text-muted'"
    >{{ $t(`env.short.${env}`) }}</span
  >
</template>
