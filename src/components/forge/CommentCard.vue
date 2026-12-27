<script setup lang="ts">
import { useI18n } from "vue-i18n";
import MarkdownView from "@/components/notes/editor/MarkdownView.vue";
import type { ForgeUser } from "@/ipc/bindings/ForgeUser";
import { formatDate } from "@/lib/format";
import { timeAgo } from "@/lib/observe/explore-rows";
import { vTip } from "@/lib/tooltip";

/** A comment, or the description, under a bar that says whose it is. Written by others: drawn as Markdown, never as HTML. */
defineProps<{ author: ForgeUser; at: number; body: string; /** It is the text the page was opened with. */ first?: boolean; /** Who opened the page. */ owner?: boolean; edited?: boolean }>();
const { t } = useI18n();
</script>
<template>
  <article class="box">
    <header class="box-head text-muted">
      <span class="min-w-0 flex-1 truncate"><span class="font-semibold text-text">{{ author.name || author.username }}</span> <time v-tip="{ text: formatDate(at) }" :datetime="new Date(at).toISOString()">{{ t(first ? "forge.detail.openedAt" : "forge.detail.commentedAt", { when: timeAgo(at) }) }}</time><template v-if="edited"> · {{ t("forge.thread.edited") }}</template></span>
      <span v-if="owner" class="shrink-0 rounded-full border border-edge px-2 text-2xs font-medium leading-4">{{ t("forge.detail.author") }}</span>
    </header>
    <div class="px-4 py-3">
      <MarkdownView v-if="body.trim()" class="selectable" :body="body" :note-id="null" notebook-id="" compact embedded />
      <p v-else class="italic text-muted">{{ t("forge.detail.noBody") }}</p>
    </div>
    <slot />
  </article>
</template>
