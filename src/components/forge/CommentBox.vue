<script setup lang="ts">
import { useI18n } from "vue-i18n";
import UiSpinner from "@/components/ui/UiSpinner.vue";
import { useSubmit } from "@/lib/use-form";
import ActionError from "./ActionError.vue";

/** The text only leaves the box after the service accepts it. */
const text = defineModel<string>({ required: true });
const props = defineProps<{ label: string; button: string; send: (body: string) => Promise<void>; /** An answer: one line until something is typed. */ small?: boolean }>();
const emit = defineEmits<{ sent: [] }>();
const { t } = useI18n();
const { busy, error, submit } = useSubmit();
const go = () => {
  if (!text.value.trim()) return;
  void submit(async () => {
    await props.send(text.value);
    text.value = "";
    emit("sent");
  });
};
</script>
<template>
  <form class="flex flex-col gap-2" @submit.prevent="go" @keydown.ctrl.enter.prevent="go" @keydown.meta.enter.prevent="go">
    <textarea v-model="text" class="field resize-y py-1.5 field-sizing-content" :class="small ? 'min-h-8' : 'min-h-20'" :rows="small ? 1 : 3" :aria-label="label" :placeholder="label" :readonly="busy" />
    <ActionError v-if="error" :error="error" />
    <div class="flex items-center gap-2">
      <button type="submit" class="btn" :disabled="busy || !text.trim()"><UiSpinner v-if="busy" :size="12" />{{ button }}</button>
      <span class="text-xs text-muted @max-md:hidden">{{ t("forge.thread.markdown") }}</span>
      <slot />
    </div>
  </form>
</template>
