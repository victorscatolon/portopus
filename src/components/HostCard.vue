<script setup lang="ts">
import { Database, DatabasePlus, Folder, MonitorUp, SquareTerminal, Star } from "@lucide/vue";
import { computed } from "vue";
import type { Host } from "@/ipc/bindings/Host";
import { hostMenu, newDbForHost, openDatabase, openFiles, openRemote, openTerminal, toggleFavorite } from "@/lib/actions";
import { tagColor } from "@/lib/defaults";
import { hostAddress, isSsh } from "@/lib/host";
import { FULL, measures, useHostSummary } from "@/lib/observe/summary";
import { remoteIcon } from "@/lib/remote";
import { useConnections } from "@/stores/connections";
import { useEntities } from "@/stores/entities";
import { usePrefs } from "@/stores/prefs";
import { DECK_TAB, useTabs } from "@/stores/tabs";
import EnvBadge from "./EnvBadge.vue";
import HostMark from "./HostMark.vue";
import IconButton from "./ui/IconButton.vue";
import UiContextMenu from "./ui/UiContextMenu.vue";
import UiMenu from "./ui/UiMenu.vue";

const props = defineProps<{ host: Host }>();
const entities = useEntities();
const connections = useConnections();
const prefs = usePrefs();
const tabs = useTabs();
const dbs = computed(() => entities.dbsByHost.get(props.host.id) ?? []);
const state = computed(() => connections.stateOf(props.host.id));
const latency = computed(() => (state.value === "connected" ? (connections.byHost.get(props.host.id)?.latencyMs ?? null) : null));
const address = computed(() => hostAddress(props.host, entities.userOf(props.host)));
const ssh = computed(() => isSsh(props.host));
const summary = useHostSummary(() => props.host.id, () => prefs.value.deckMetrics && ssh.value && state.value === "connected", () => tabs.activeId === DECK_TAB);
const usage = computed(() => measures(summary.value));
const color = computed(() => tagColor(props.host.color));
// One database opens directly; several ask which one; none starts a new record.
const dbItems = computed(() => dbs.value.map((d) => ({ label: d.name, icon: Database, run: () => openDatabase(d.id) })));
const remotes = computed(() => entities.remotesByHost.get(props.host.id) ?? []);
const remoteItems = computed(() => remotes.value.map((r) => ({ label: r.name, icon: remoteIcon(r), run: () => openRemote(r) })));
</script>
<template>
  <UiContextMenu :items="hostMenu(host)">
    <article class="deck-card group/card" :aria-label="host.name">
      <div v-if="host.environment === 'production'" class="prod-strip" />
      <div class="flex flex-1 flex-col p-3.5" :class="host.environment === 'production' && 'pt-2.5'">
        <div class="flex items-start gap-3">
          <HostMark :os="host.os" :state="state" :size="38" class="mt-0.5" />
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <h3 class="min-w-0 truncate text-base font-semibold" :title="host.name">{{ host.name }}</h3>
              <span v-if="color" class="size-2 shrink-0 rounded-full" :style="{ background: color }" />
              <span class="flex-1" />
              <button type="button" class="icon-btn -my-1 -mr-1 size-6! overflow-hidden focus-visible:opacity-100 group-hover/card:opacity-100" :class="host.favorite ? 'text-accent' : 'w-0! opacity-0 focus-visible:w-6! group-hover/card:w-6! touch:w-9!'" :aria-label="$t(host.favorite ? 'common.unfavorite' : 'common.favorite')" @click="toggleFavorite('host', host)">
                <Star :size="13" :fill="host.favorite ? 'currentColor' : 'none'" aria-hidden="true" />
              </button>
              <EnvBadge :env="host.environment" />
            </div>
            <p class="mt-0.5 truncate font-mono text-xs text-muted" :title="address">{{ address }}</p>
            <p v-if="host.tags.length" class="mt-0.5 truncate text-xs text-faint">{{ host.tags.join(", ") }}</p>
          </div>
        </div>
        <dl v-if="usage.length" class="mt-3 grid grid-cols-3 gap-2.5 text-2xs" :aria-label="$t('observe.explore.summary.label', { name: host.name })">
          <div v-for="m in usage" :key="m.key" class="min-w-0">
            <div class="flex items-baseline justify-between gap-1">
              <dt class="truncate text-muted">{{ $t(`observe.explore.summary.${m.key}`) }}</dt>
              <dd class="tabular-nums" :class="m.value >= FULL ? 'font-semibold text-danger' : 'text-text'">{{ m.value }}%</dd>
            </div>
            <div class="mt-1 h-1 overflow-hidden rounded-full bg-hover" aria-hidden="true"><div class="h-full rounded-full" :class="m.value >= FULL ? 'bg-danger' : 'bg-edge'" :style="{ width: `${m.value}%` }" /></div>
          </div>
        </dl>
        <div class="mt-auto flex items-center gap-1 pt-3">
          <button v-if="ssh" type="button" class="open" :aria-label="$t('host.terminalOf', { name: host.name })" @click="openTerminal(host.id)"><SquareTerminal :size="15" :stroke-width="1.75" aria-hidden="true" />{{ $t("deck.terminal") }}</button>
          <button v-else type="button" class="open" :aria-label="$t('host.filesOf', { name: host.name })" @click="openFiles(host.id)"><Folder :size="15" :stroke-width="1.75" aria-hidden="true" />{{ $t("deck.files") }}</button>
          <IconButton v-if="ssh" class="way" :icon="Folder" :size="16" :label="$t('host.filesOf', { name: host.name })" @click="openFiles(host.id)" />
          <UiMenu v-if="dbs.length > 1" :items="dbItems"><IconButton class="way" :icon="Database" :size="16" :label="$t('host.databaseOf', { name: host.name })" /></UiMenu>
          <IconButton v-else-if="dbs.length" class="way" :icon="Database" :size="16" :label="$t('host.databaseOf', { name: host.name })" @click="openDatabase(dbs[0].id)" />
          <UiMenu v-if="remotes.length > 1" :items="remoteItems"><IconButton class="way" :icon="MonitorUp" :size="16" :label="$t('remote.host.open', { name: host.name })" /></UiMenu>
          <IconButton v-else-if="remotes.length" class="way" :icon="remoteIcon(remotes[0])" :size="16" :label="$t('remote.host.open', { name: host.name })" @click="openRemote(remotes[0])" />
          <!-- Something to add, not to open: it waits for the pointer. -->
          <IconButton v-if="ssh && !dbs.length" class="way opacity-0 focus-visible:opacity-100 group-hover/card:opacity-100" :icon="DatabasePlus" :size="16" :label="$t('host.addDatabaseTo', { name: host.name })" @click="newDbForHost(host)" />
          <span v-if="latency !== null" class="ml-auto shrink-0 pr-0.5 text-xs tabular-nums text-live">{{ latency }} ms</span>
        </div>
      </div>
    </article>
  </UiContextMenu>
</template>
<style scoped>
.open {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 30px;
  margin-right: 2px;
  padding: 0 13px 0 11px;
  border-radius: 999px;
  background: var(--hover);
  font-size: 12px;
  font-weight: 500;
  transition: background-color 0.15s, color 0.15s;
}
.open:hover {
  background: var(--text);
  color: var(--bg);
}
.way {
  width: 30px;
  height: 30px;
  border-radius: 999px;
}
:global([data-touch] .open),
:global([data-touch] .way) {
  min-width: 40px;
  height: 40px;
}
</style>
