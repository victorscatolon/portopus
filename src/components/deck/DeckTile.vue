<script setup lang="ts">
import type { Environment } from "@/ipc/bindings/Environment";
import EnvBadge from "../EnvBadge.vue";
/** Something that opens in one way only, such as a database: the whole card is the button. */
defineProps<{ name: string; address: string; env: Environment; color?: string | null }>();
</script>
<template>
  <button type="button" class="deck-card text-left">
    <span v-if="env === 'production'" class="prod-strip" />
    <span class="flex flex-1 items-center gap-3 p-3.5">
      <slot name="icon" />
      <span class="min-w-0 flex-1">
        <span class="flex items-center gap-2">
          <span class="min-w-0 truncate text-base font-semibold">{{ name }}</span>
          <span v-if="color" class="size-2 shrink-0 rounded-full" :style="{ background: color }" />
          <span class="flex-1" />
          <EnvBadge :env="env" />
        </span>
        <span class="mt-0.5 block truncate font-mono text-xs text-muted">{{ address }}</span>
      </span>
    </span>
  </button>
</template>
