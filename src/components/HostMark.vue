<script setup lang="ts">
import type { ConnectionState } from "@/ipc/bindings/ConnectionState";
import BrandIcon from "./BrandIcon.vue";
/** Logo of the host with its port: lit while connected, turning while it connects, nothing when it is off. */
withDefaults(defineProps<{ os?: string | null; state: ConnectionState["state"]; size?: number }>(), { os: null, size: 18 });
</script>
<template>
  <span class="relative inline-flex shrink-0">
    <BrandIcon :os="os" :size="size" />
    <span
      v-if="state !== 'disconnected'"
      class="port absolute rounded-full"
      :class="[size > 24 ? '-bottom-[3px] -right-[3px] size-3' : '-bottom-[3px] -right-[3px] size-[9px]', state === 'connected' ? 'bg-live' : 'bg-raised']"
    >
      <span v-if="state !== 'connected'" class="spinner absolute inset-0 rounded-full border-2 border-live border-t-transparent" />
    </span>
    <span class="sr-only">{{ $t(`conn.${state}`) }}</span>
  </span>
</template>
<style scoped>
/* A ring of the surface below separates the port from the logo. */
.port {
  box-shadow: 0 0 0 2px var(--mark-ground, var(--raised));
}
</style>
