<script setup lang="ts">
import { Copy } from "@lucide/vue";
import { useI18n } from "vue-i18n";
import IconButton from "@/components/ui/IconButton.vue";
import { copyText } from "@/lib/clipboard";
import { useUi } from "@/stores/ui";
/** A result, with its name on top and a button to copy it. */
const props = defineProps<{ label: string; value: string; /** Several lines, with their spaces. */ block?: boolean }>();
const { t } = useI18n();
const ui = useUi();
const copy = () => copyText(props.value).then(() => ui.ok(t("tools.copied")), ui.fail);
</script>
<template>
  <div role="group" :aria-label="label" class="min-w-0 rounded-md border border-line bg-raised">
    <div class="flex items-center gap-2 pl-3.5 pr-1.5 pt-1">
      <span class="min-w-0 flex-1 truncate text-xs font-medium text-muted">{{ label }}</span>
      <slot />
      <IconButton :icon="Copy" :size="14" :label="t('tools.copy', { name: label })" :disabled="!value" @click="copy" />
    </div>
    <component :is="block ? 'pre' : 'p'" class="selectable min-h-7 px-3.5 pb-2.5 font-mono text-xs leading-relaxed [overflow-wrap:anywhere]" :class="block && 'max-h-[60vh] overflow-auto whitespace-pre-wrap'">{{ value }}</component>
  </div>
</template>
