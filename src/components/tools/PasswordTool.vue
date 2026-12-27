<script setup lang="ts">
import { useI18n } from "vue-i18n";
import PasswordGenerator from "@/components/credentials/PasswordGenerator.vue";
import { passwordCopy } from "@/ipc/commands";
import { copySecret } from "@/lib/credentials";
const { t } = useI18n();
</script>
<template>
  <PasswordGenerator plain :action="t('common.copy')" @use="copySecret(() => passwordCopy($event))" />
</template>
