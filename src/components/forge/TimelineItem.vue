<script setup lang="ts">
import UiAvatar from "@/components/ui/UiAvatar.vue";
/** Something someone said, with the face at the left when there is room. */
defineProps<{ name: string }>();
</script>
<template>
  <li class="relative flex gap-3">
    <UiAvatar class="@max-2xl:hidden" :name="name" :size="32" />
    <div class="min-w-0 flex-1"><slot /></div>
  </li>
</template>
