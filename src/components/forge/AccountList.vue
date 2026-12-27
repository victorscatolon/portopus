<script setup lang="ts">
import { Pencil, Trash2 } from "@lucide/vue";
import { useI18n } from "vue-i18n";
import IconButton from "@/components/ui/IconButton.vue";
import type { ForgeAccount } from "@/ipc/bindings/ForgeAccount";
import { deleteAccount, healthOf, KIND_ICONS, KIND_NAMES } from "@/lib/forge/accounts";
import { useForge } from "@/stores/forge";
import { useUi } from "@/stores/ui";
import TokenRenew from "./TokenRenew.vue";

defineProps<{ accounts: ForgeAccount[] }>();
const { t } = useI18n();
const ui = useUi();
const forge = useForge();
const stateOf = (a: ForgeAccount) => {
  const health = healthOf(forge.errorOf(a.id));
  return health === "ok" && forge.loadedAt(a.id) === null ? "waiting" : health;
};
</script>
<template>
  <ul class="list-card">
    <li v-for="a in accounts" :key="a.id" class="gap-3! py-2.5 pl-3.5">
      <span class="list-icon"><component :is="KIND_ICONS[a.kind]" :size="17" :stroke-width="1.75" aria-hidden="true" /></span>
      <div class="min-w-0 flex-1">
        <p class="flex items-baseline gap-2"><span class="truncate text-base font-semibold">{{ a.name }}</span><span class="shrink-0 text-xs text-muted">{{ KIND_NAMES[a.kind] }}</span></p>
        <p class="truncate font-mono text-xs text-muted">{{ a.url }}</p>
      </div>
      <span class="flex shrink-0 flex-col items-end text-xs"><span :class="stateOf(a) === 'refused' || stateOf(a) === 'failed' ? 'text-danger' : 'text-muted'">{{ t(`forge.health.${stateOf(a)}`) }}</span><TokenRenew :account="a" /></span>
      <IconButton :icon="Pencil" :size="14" :label="t('forge.account.edit', { name: a.name })" @click="ui.open('forgeAccount', { value: a })" />
      <IconButton :icon="Trash2" :size="14" :label="t('forge.account.deleteOf', { name: a.name })" @click="deleteAccount(a).catch(ui.fail)" />
    </li>
  </ul>
</template>
