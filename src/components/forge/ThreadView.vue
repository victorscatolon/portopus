<script setup lang="ts">
import { CircleCheck, Pencil } from "@lucide/vue";
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import MarkdownView from "@/components/notes/editor/MarkdownView.vue";
import UiAvatar from "@/components/ui/UiAvatar.vue";
import type { PullAction } from "@/ipc/bindings/PullAction";
import type { PullThread } from "@/ipc/bindings/PullThread";
import { timeAgo } from "@/lib/observe/explore-rows";
import { useSubmit } from "@/lib/use-form";
import ActionError from "./ActionError.vue";
import CommentBox from "./CommentBox.vue";
import CommentCard from "./CommentCard.vue";
import TimelineItem from "./TimelineItem.vue";

/** A conversation. The text is written by others: it is drawn as Markdown, never as HTML. */
const props = defineProps<{ thread: PullThread; canResolve: boolean; act: (action: Extract<PullAction, { type: "reply" | "resolve" }>) => Promise<void>; /** In the conversation, with the face at the left. */ timeline?: boolean; /** Who opened the page. */ owner?: string }>();
/** Reply being written. It belongs to the pane, which outlives this view. */
const draft = defineModel<string>("draft", { default: "" });
const { t } = useI18n();
const system = computed(() => props.thread.comments.every((c) => c.system));
const open = ref(!props.thread.resolved || !!draft.value);
const resolving = useSubmit();
const resolve = () =>
  void resolving.submit(async () => {
    const resolved = !props.thread.resolved;
    await props.act({ type: "resolve", thread: props.thread.id, resolved });
    if (!draft.value) open.value = !resolved;
  });
/** A general comment: its own bar says whose it is. */
const said = computed(() => (props.thread.resolvable ? null : props.thread.comments[0]));
const rest = computed(() => (said.value ? props.thread.comments.slice(1) : props.thread.comments));
const place = computed(() => {
  const at = props.thread.place;
  const line = at?.newLine ?? at?.oldLine;
  return at && (line ? `${at.path}:${line}` : at.path);
});
</script>
<template>
  <li v-if="system" class="relative flex gap-3 text-xs text-muted" :class="timeline ? '@2xl:pl-11' : 'py-1.5'">
    <span v-if="timeline" class="relative ml-1.5 grid size-5 shrink-0 place-items-center rounded-full border border-line bg-raised" aria-hidden="true"><Pencil :size="10" /></span>
    <div class="min-w-0 flex-1 py-px"><p v-for="c in thread.comments" :key="c.id" class="[overflow-wrap:anywhere]"><span class="font-semibold text-text">{{ c.author.name || c.author.username }}</span> {{ c.body }} · {{ timeAgo(c.createdAt) }}</p></div>
  </li>
  <component :is="timeline ? TimelineItem : 'li'" v-else :name="timeline ? thread.comments[0]?.author.name || thread.comments[0]?.author.username || '' : undefined" :class="!timeline && 'my-2'">
    <component :is="said ? CommentCard : 'div'" class="box" v-bind="said ? { author: said.author, at: said.createdAt, body: said.body, edited: said.edited, owner: said.author.username === owner } : {}">
      <button v-if="thread.resolvable" type="button" class="box-head w-full text-left text-xs text-muted hover:bg-hover" :class="!open && 'border-b-0'" :aria-expanded="open" @click="open = !open">
        <span class="min-w-0 flex-1 truncate font-mono">{{ place ?? t("forge.thread.general") }}</span>
        <span class="flex shrink-0 items-center gap-1" :class="!thread.resolved && 'font-medium text-text'"><CircleCheck v-if="thread.resolved" :size="13" class="text-live" aria-hidden="true" />{{ t(thread.resolved ? "forge.thread.resolved" : "forge.thread.open") }}</span>
      </button>
      <template v-if="open">
        <div v-for="(c, i) in rest" :key="c.id" class="flex gap-2.5 px-4 py-3" :class="(i > 0 || said) && 'border-t border-line'">
          <UiAvatar :name="c.author.name || c.author.username" :size="24" />
          <div class="min-w-0 flex-1">
            <p class="text-xs text-muted"><span class="font-semibold text-text">{{ c.author.name || c.author.username }}</span> · {{ timeAgo(c.createdAt) }}<template v-if="c.edited"> · {{ t("forge.thread.edited") }}</template></p>
            <MarkdownView class="selectable" :body="c.body" :note-id="null" notebook-id="" compact embedded />
          </div>
        </div>
        <div v-if="thread.canReply" class="border-t border-line px-4 py-3">
          <CommentBox v-model="draft" small :label="t('forge.thread.replyTo')" :button="t('forge.thread.reply')" :send="(body) => act({ type: 'reply', thread: thread.id, body })">
            <button v-if="canResolve && thread.resolvable" type="button" class="btn ml-auto" :disabled="resolving.busy.value" @click="resolve">{{ t(thread.resolved ? "forge.thread.reopen" : "forge.thread.resolve") }}</button>
          </CommentBox>
          <ActionError v-if="resolving.error.value" class="mt-2" :error="resolving.error.value" />
        </div>
      </template>
    </component>
  </component>
</template>
