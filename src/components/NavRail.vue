<script setup lang="ts">
import { NotebookText, PanelLeft, Search } from "@lucide/vue";
import { computed } from "vue";
import { displayCombo } from "@/lib/combo";
import { leaves } from "@/lib/layout";
import { NAV_GROUPS, NAV_SYSTEM, pageAvailable } from "@/lib/nav";
import { ICONS } from "@/lib/pane-info";
import { compact } from "@/lib/platform";
import { useBoardNews } from "@/stores/board-news";
import { useForge } from "@/stores/forge";
import { useKeymap } from "@/stores/keymap";
import { useTabs } from "@/stores/tabs";
import { useUi } from "@/stores/ui";
import symbol from "../../docs/brand/portopus-symbol.svg";
import IconButton from "./ui/IconButton.vue";
const tabs = useTabs();
const ui = useUi();
const keymap = useKeymap();
const forge = useForge();
const boardNews = useBoardNews();
/** What waits for the user in a page. */
const waiting = (kind: string) => (kind === "git" ? forge.count : kind === "boards" ? boardNews.unread : 0);
const current = computed(() => leaves(tabs.active.root).map((l) => l.pane.kind));
const notesOpen = computed(() => ui.sidebarMode === "notes" && ui.sidebarOpen);
</script>
<template>
  <nav class="flex min-h-0 flex-col items-center gap-0.5 bg-panel pb-2 pt-2.5" :aria-label="$t('nav.label')">
    <img :src="symbol" class="mb-2 h-[26px] shrink-0" alt="" />
    <IconButton v-if="!compact" class="rail-btn" side="right" :icon="PanelLeft" :size="18" :label="$t('actions.toggleSidebar')" :combo="displayCombo(keymap.combos.toggleSidebar)" :aria-expanded="ui.sidebarOpen" @click="ui.toggleSidebar" />
    <IconButton class="rail-btn" side="right" :icon="Search" :size="18" :label="$t('actions.palette')" :combo="displayCombo(keymap.combos.palette)" @click="ui.togglePalette()" />
    <!-- In a low window only this part scrolls. -->
    <div class="flex min-h-0 w-full flex-1 flex-col items-center overflow-y-auto [scrollbar-width:none]">
      <div v-for="group in NAV_GROUPS" :key="group.id" role="group" class="rail-group" :aria-label="$t(`nav.group.${group.id}`)">
        <template v-for="kind in group.pages.filter(pageAvailable)" :key="kind">
          <IconButton v-if="kind === 'notes'" class="rail-btn" side="right" :icon="NotebookText" :size="18" :label="$t('notes.shell.title')" :on="notesOpen" :aria-pressed="notesOpen" @click="ui.showSidebar(notesOpen ? 'hosts' : 'notes')" />
          <span v-else class="relative">
            <IconButton class="rail-btn" side="right" :icon="ICONS[kind]" :size="18" :label="!waiting(kind) ? $t(`nav.${kind}`) : $t(kind === 'git' ? 'forge.navCount' : 'boards.news.navCount', { n: waiting(kind) })" :on="current.includes(kind)" :aria-current="current.includes(kind) ? 'page' : undefined" @click="tabs.openSingleton(kind)" />
            <span v-if="waiting(kind)" class="pointer-events-none absolute -right-0.5 -top-0.5 min-w-4 rounded-full bg-cta px-1 text-center text-2xs font-semibold tabular-nums text-on-cta" aria-hidden="true">{{ waiting(kind) > 99 ? "99+" : waiting(kind) }}</span>
          </span>
        </template>
      </div>
    </div>
    <div role="group" class="rail-group" :aria-label="$t('nav.group.app')">
      <IconButton v-for="kind in NAV_SYSTEM.filter(pageAvailable)" :key="kind" class="rail-btn" side="right" :icon="ICONS[kind]" :size="18" :label="$t(`nav.${kind}`)" :combo="kind === 'settings' ? displayCombo(keymap.combos.openSettings) : undefined" :on="current.includes(kind)" :aria-current="current.includes(kind) ? 'page' : undefined" @click="tabs.openSingleton(kind)" />
    </div>
  </nav>
</template>
<style scoped>
.rail-group {
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}
.rail-group::before {
  content: "";
  width: 20px;
  height: 1px;
  margin: 6px 0 4px;
  background: var(--line);
}
.rail-btn {
  width: 36px;
  height: 36px;
  border-radius: 12px;
}
:global([data-touch] .rail-btn) {
  width: 40px;
  height: 40px;
}
@media (max-height: 820px) {
  .rail-btn {
    height: 32px;
    border-radius: 11px;
  }
}
.rail-btn[data-on="true"],
.rail-btn[data-on="true"]:hover {
  background: var(--text);
  color: var(--bg);
}
</style>
