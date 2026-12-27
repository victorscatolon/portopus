<script setup lang="ts">
import { CircleCheck, CircleDot, ExternalLink, RefreshCw } from "@lucide/vue";
import { computed, onBeforeUnmount, ref, useTemplateRef } from "vue";
import { useI18n } from "vue-i18n";
import PickList from "@/components/boards/PickList.vue";
import AccountState from "@/components/forge/AccountState.vue";
import ActionError from "@/components/forge/ActionError.vue";
import CommentBox from "@/components/forge/CommentBox.vue";
import CommentCard from "@/components/forge/CommentCard.vue";
import SideBlock from "@/components/forge/SideBlock.vue";
import StateMark from "@/components/forge/StateMark.vue";
import ThreadView from "@/components/forge/ThreadView.vue";
import TimelineItem from "@/components/forge/TimelineItem.vue";
import IconButton from "@/components/ui/IconButton.vue";
import UiAvatar from "@/components/ui/UiAvatar.vue";
import UiCheck from "@/components/ui/UiCheck.vue";
import UiEmpty from "@/components/ui/UiEmpty.vue";
import UiSpinner from "@/components/ui/UiSpinner.vue";
import UiTag from "@/components/ui/UiTag.vue";
import type { IssueAction } from "@/ipc/bindings/IssueAction";
import type { NamedItem } from "@/ipc/bindings/NamedItem";
import type { PullAction } from "@/ipc/bindings/PullAction";
import { forgeActOnIssue, forgeIssue, forgeIssueThreads, forgeProject } from "@/ipc/commands";
import { useDrafts } from "@/lib/forge/drafts";
import { useLoad } from "@/lib/forge/load";
import { changeOf, labelItem, personItem, searchLabels, searchPeople } from "@/lib/forge/projects";
import { newId, type PaneSpec } from "@/lib/layout";
import { openWeb } from "@/lib/observe/explore-query";
import { timeAgo } from "@/lib/observe/explore-rows";
import { useDocumentVisible, useRefreshClock } from "@/lib/observe/refresh";
import { useSubmit } from "@/lib/use-form";
import { useEntities } from "@/stores/entities";
import { useForge } from "@/stores/forge";
import { useTabs } from "@/stores/tabs";

const props = defineProps<{ leafId: string; pane: Extract<PaneSpec, { kind: "issue" }>; visible: boolean; active: boolean }>();
const { t } = useI18n();
const entities = useEntities();
const forge = useForge();
const account = computed(() => entities.lists.forgeAccount.find((a) => a.id === props.pane.accountId));
const { accountId, project, number } = props.pane;
const reference = { project, number };
const { data, error, at, busy, load } = useLoad(async (connect, opId, alsoOp) => {
  const [detail, threads] = await Promise.all([forgeIssue(accountId, reference, connect, opId), forgeIssueThreads(accountId, reference, connect, alsoOp())]);
  return { detail, threads };
});
void load();
const issue = computed(() => data.value?.detail.summary);
/** Done or not, everything is read again: after a silence, only that tells what happened. */
async function act(action: IssueAction) {
  try {
    await forgeActOnIssue(accountId, reference, action, newId());
  } finally {
    await load();
    void forge.ask(accountId, false);
  }
}
/** There is nothing to resolve in an issue. */
const answer = async (action: PullAction) => (action.type === "reply" ? act(action) : undefined);
const acting = useSubmit();
const run = (action: IssueAction) => void acting.submit(() => act(action));

/** Asked for only when the list opens. */
let known: Promise<{ name: string }[]> | null = null;
async function loadLabels(text: string, opId: string) {
  known ??= forgeProject(accountId, project, true, opId).then((p) => p.labels);
  try {
    const labels = await known;
    return await searchLabels(() => labels)(text);
  } catch (e) {
    known = null;
    throw e;
  }
}
const loadPeople = searchPeople(accountId, project);
const labels = computed({ get: () => issue.value?.labels.map(labelItem) ?? [], set: (after: NamedItem[]) => run({ type: "labels", ...changeOf(labels.value, after) }) });
const people = computed({ get: () => issue.value?.assignees.map(personItem) ?? [], set: (after: NamedItem[]) => run({ type: "assignees", ...changeOf(people.value, after) }) });

const colorOf = (name: string) => issue.value?.labels.find((l) => l.name === name)?.color ?? null;

const { drafts, comment, mayLeave } = useDrafts();
const history = ref(false);
const threads = computed(() => (data.value?.threads ?? []).filter((x) => history.value || x.comments.some((c) => !c.system)));
const hasHistory = computed(() => (data.value?.threads ?? []).some((x) => x.comments.every((c) => c.system)));
const windowVisible = useDocumentVisible();
useRefreshClock(ref(60), computed(() => props.visible && windowVisible.value), () => void load(true));

const head = useTemplateRef<HTMLElement>("head");
const unregister = useTabs().register(props.leafId, { focus: () => head.value?.focus(), canClose: mayLeave });
onBeforeUnmount(unregister);
</script>
<template>
  <UiEmpty v-if="!account" fill :title="t('forge.account.missing')" :body="t('forge.account.missingBody')" />
  <div v-else class="@container flex h-full min-h-0 flex-col">
    <div v-if="error" class="px-6 pt-1"><AccountState :account="account" :error="error" :at="data && at" :busy="busy" @retry="load()" /></div>
    <p v-if="!data || !issue" class="flex items-center gap-2 p-4 text-muted"><template v-if="busy"><UiSpinner />{{ t("common.loading") }}</template></p>
    <template v-else>
      <header class="px-6 pb-4 pt-1 @max-2xl:px-4">
        <div class="flex items-start gap-2">
          <h1 ref="head" tabindex="-1" class="selectable min-w-0 flex-1 text-xl font-semibold outline-none [overflow-wrap:anywhere]">{{ issue.title }} <span class="font-normal text-muted">#{{ issue.reference.number }}</span></h1>
          <IconButton :icon="RefreshCw" :size="14" :label="t('forge.refresh')" @click="load()" />
          <IconButton :icon="ExternalLink" :size="14" :label="t('forge.openInBrowser')" @click="openWeb(issue.url)" />
        </div>
        <div class="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-muted">
          <StateMark of="issue" :state="issue.closed ? 'closed' : 'open'" pill />
          <span><span class="font-semibold text-text">{{ issue.author.name || issue.author.username }}</span> {{ t("forge.issue.opened", { when: timeAgo(issue.createdAt) }) }}</span>
        </div>
      </header>
      <div class="min-h-0 flex-1 overflow-y-auto px-6 pb-8 @max-2xl:px-4">
        <div class="grid max-w-[1120px] gap-x-8 gap-y-6 border-t border-line pt-4 @4xl:grid-cols-[minmax(0,1fr)_232px]">
          <div class="min-w-0">
            <ul class="timeline">
              <TimelineItem :name="issue.author.name || issue.author.username"><CommentCard :author="issue.author" :at="issue.createdAt" :body="data.detail.body" first owner /></TimelineItem>
              <li v-if="hasHistory" class="relative @2xl:pl-11"><UiCheck v-model="history" class="w-fit rounded-full bg-bg py-0.5 pr-3 text-xs text-muted" :label="t('forge.detail.history')" /></li>
              <ThreadView v-for="x in threads" :key="x.id" v-model:draft="drafts[x.id]" timeline :owner="issue.author.username" :thread="x" :can-resolve="false" :act="answer" />
            </ul>
            <div class="mt-5 @2xl:pl-11">
              <CommentBox v-model="comment" :label="t('forge.thread.newComment')" :button="t('forge.thread.comment')" :send="(body) => act({ type: 'comment', body })">
                <button type="button" class="btn ml-auto" :disabled="acting.busy.value" @click="run({ type: 'setOpen', open: issue.closed })"><UiSpinner v-if="acting.busy.value" :size="12" /><component :is="issue.closed ? CircleDot : CircleCheck" v-else :size="14" aria-hidden="true" />{{ t(issue.closed ? "forge.issue.reopen" : "forge.issue.close") }}</button>
              </CommentBox>
              <ActionError v-if="acting.error.value" class="mt-2" :error="acting.error.value" />
            </div>
          </div>
          <aside>
            <SideBlock :title="t('forge.issue.assignees')">
              <PickList v-model="people" class="-mx-2 w-[calc(100%+16px)]!" quiet many :label="t('forge.issue.assignees')" :placeholder="t('forge.issue.nobody')" :load="loadPeople" :disabled="acting.busy.value"><template #item="{ item }"><span class="flex w-full items-center gap-2 py-0.5"><UiAvatar :name="item.name" :size="20" /><span class="min-w-0 truncate">{{ item.name }}</span></span></template></PickList>
            </SideBlock>
            <SideBlock :title="t('forge.issue.labels')">
              <PickList v-model="labels" class="-mx-2 w-[calc(100%+16px)]!" quiet many :label="t('forge.issue.labels')" :placeholder="t('forge.issue.noLabels')" :load="loadLabels" :disabled="acting.busy.value"><template #item="{ item }"><UiTag :name="item.name" :color="colorOf(item.name)" /></template></PickList>
            </SideBlock>
          </aside>
        </div>
      </div>
    </template>
  </div>
</template>
