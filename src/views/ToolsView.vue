<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import UiSelect from "@/components/ui/UiSelect.vue";
import ViewPage from "@/components/ViewPage.vue";
import { currentTool, TOOL_IDS, TOOLS, type ToolId } from "@/lib/tools/registry";
const { t } = useI18n();
const options = computed(() => TOOL_IDS.map((value) => ({ value, label: t(`tools.name.${value}`) })));
</script>
<template>
  <ViewPage heading under flush :title="t('nav.tools')">
    <div class="flex min-h-0 flex-1 pt-4">
      <nav class="side-card mb-4! ml-6! mt-0! hidden w-56 shrink-0 overflow-y-auto p-1.5 @2xl:block" :aria-label="t('tools.list')">
        <button v-for="id in TOOL_IDS" :key="id" type="button" class="flex h-[30px] w-full items-center gap-2 rounded-[9px] px-2.5 text-left focus-visible:-outline-offset-2" :class="id === currentTool ? 'bg-hover font-semibold' : 'text-muted hover:bg-hover/50 hover:text-text'" :aria-current="id === currentTool ? 'true' : undefined" @click="currentTool = id">
          <component :is="TOOLS[id].icon" :size="14" class="shrink-0" aria-hidden="true" />{{ t(`tools.name.${id}`) }}
        </button>
      </nav>
      <div class="@container min-w-0 flex-1 overflow-y-auto px-4 pb-12 @2xl:px-6">
        <UiSelect class="mb-4 @2xl:hidden" :model-value="currentTool" :options="options" :label="t('tools.list')" @update:model-value="currentTool = $event as ToolId" />
        <div class="max-w-[760px]">
          <h2 class="font-semibold">{{ t(`tools.name.${currentTool}`) }}</h2>
          <p class="mb-4 mt-0.5 text-muted">{{ t(`tools.body.${currentTool}`) }}</p>
          <KeepAlive><component :is="TOOLS[currentTool].view" /></KeepAlive>
        </div>
      </div>
    </div>
  </ViewPage>
</template>
