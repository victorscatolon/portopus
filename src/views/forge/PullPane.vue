<script setup lang="ts">
import { CirclePlay, ExternalLink, FileDiff, MessagesSquare, RefreshCw } from "@lucide/vue";
import { computed, onBeforeUnmount, ref, useTemplateRef } from "vue";
import { I18nT, useI18n } from "vue-i18n";
import SegmentedTabs from "@/components/api/fields/SegmentedTabs.vue";
import AccountState from "@/components/forge/AccountState.vue";
import ActionError from "@/components/forge/ActionError.vue";
import CommentBox from "@/components/forge/CommentBox.vue";
import CommentCard from "@/components/forge/CommentCard.vue";
import DiffView from "@/components/forge/DiffView.vue";
import MergeBox from "@/components/forge/MergeBox.vue";
import PipelineView from "@/components/forge/PipelineView.vue";
import PullActions from "@/components/forge/PullActions.vue";
import PullSide from "@/components/forge/PullSide.vue";
import StateMark from "@/components/forge/StateMark.vue";
import ThreadView from "@/components/forge/ThreadView.vue";
import TimelineItem from "@/components/forge/TimelineItem.vue";
import IconButton from "@/components/ui/IconButton.vue";
import UiCheck from "@/components/ui/UiCheck.vue";
import UiEmpty from "@/components/ui/UiEmpty.vue";
import UiSpinner from "@/components/ui/UiSpinner.vue";
import type { ForgeCapabilities } from "@/ipc/bindings/ForgeCapabilities";
import type { PullAction } from "@/ipc/bindings/PullAction";
import { forgeAct, forgeCapabilities, forgePull, forgeThreads } from "@/ipc/commands";
import { useDrafts } from "@/lib/forge/drafts";
import { useLoad } from "@/lib/forge/load";
import { isMoving, numberOf } from "@/lib/forge/pulls";
import { newId, type PaneSpec } from "@/lib/layout";
import { openWeb } from "@/lib/observe/explore-query";
import { useDocumentVisible, useRefreshClock } from "@/lib/observe/refresh";
import { useSubmit } from "@/lib/use-form";
import { useEntities } from "@/stores/entities";
import { useForge } from "@/stores/forge";
import { useTabs } from "@/stores/tabs";

const props = defineProps<{ leafId: string; pane: Extract<PaneSpec, { kind: "pull" }>; visible: boolean; active: boolean }>();
const { t } = useI18n();
const entities = useEntities();
const account = computed(() => entities.lists.forgeAccount.find((a) => a.id === props.pane.accountId));
const reference = computed(() => ({ project: props.pane.project, number: props.pane.number }));
const { data, error, at, busy, load } = useLoad(async (connect, opId, alsoOp) => {
  const [detail, threads] = await Promise.all([forgePull(props.pane.accountId, reference.value, connect, opId), forgeThreads(props.pane.accountId, reference.value, connect, alsoOp())]);
  return { detail, threads };
});
void load();
const detail = computed(() => data.value?.detail);
const forge = useForge();
/** Done or not, everything is read again: after a silence, only that tells what happened. */
async function act(action: PullAction, password?: string) {
  const { accountId } = props.pane;
  try {
    await forgeAct(accountId, reference.value, action, password ?? null, newId());
  } finally {
    await load();
    void forge.ask(accountId, false);
  }
}
const acting = useSubmit();
const able = ref<ForgeCapabilities | null>(null);
if (account.value) forgeCapabilities(account.value.kind).then((c) => (able.value = c), () => undefined);
const { drafts, comment, mayLeave } = useDrafts();

const windowVisible = useDocumentVisible();
const shown = computed(() => props.visible && windowVisible.value);
useRefreshClock(computed(() => (isMoving(detail.value?.summary.pipeline) ? 15 : 60)), shown, () => void load(true));

const pull = computed(() => detail.value?.summary);
type View = "talk" | "changes" | "pipeline";
const view = ref<View>("talk");
const views = computed(() => [
  { id: "talk" as const, label: t("forge.detail.talk"), icon: MessagesSquare, mark: pull.value?.comments },
  ...(detail.value?.pipeline ? [{ id: "pipeline" as const, label: t("forge.detail.pipeline"), icon: CirclePlay }] : []),
  { id: "changes" as const, label: t("forge.detail.changes"), icon: FileDiff, mark: detail.value?.changedFiles ?? undefined },
]);
const current = computed({ get: () => (view.value === "pipeline" && !detail.value?.pipeline ? "talk" : view.value), set: (v: View) => (view.value = v) });
/** Also what the service wrote by itself, such as "added 2 commits". */
const history = ref(false);
const threads = computed(() => (data.value?.threads ?? []).filter((x) => history.value || x.comments.some((c) => !c.system)));

const hasHistory = computed(() => (data.value?.threads ?? []).some((x) => x.comments.every((c) => c.system)));

const head = useTemplateRef<HTMLElement>("head");
const unregister = useTabs().register(props.leafId, { focus: () => head.value?.focus(), canClose: mayLeave });
onBeforeUnmount(unregister);
</script>
<template>
  <UiEmpty v-if="!account" fill :title="t('forge.account.missing')" :body="t('forge.account.missingBody')" />
  <div v-else class="@container flex h-full min-h-0 flex-col">
    <div v-if="error" class="px-6 pt-1"><AccountState :account="account" :error="error" :at="data && at" :busy="busy" @retry="load()" /></div>
    <p v-if="!detail || !pull" class="flex items-center gap-2 p-4 text-muted"><template v-if="busy"><UiSpinner />{{ t("common.loading") }}</template></p>
    <template v-else>
      <header class="px-6 pb-3 pt-1 @max-2xl:px-4">
        <div class="flex items-start gap-x-4 gap-y-2 @max-2xl:flex-col">
          <h1 ref="head" tabindex="-1" class="selectable min-w-0 flex-1 text-xl font-semibold outline-none [overflow-wrap:anywhere]">{{ pull.title }} <span class="font-normal text-muted">{{ numberOf(account.kind, pull.reference.number) }}</span></h1>
          <div class="flex shrink-0 items-center gap-1">
            <PullActions class="mr-1" part="review" :work="acting" :kind="account.kind" :able="able" :detail="detail" :act="act" />
            <IconButton :icon="RefreshCw" :size="14" :label="t('forge.refresh')" @click="load()" />
            <IconButton :icon="ExternalLink" :size="14" :label="t('forge.openInBrowser')" @click="openWeb(pull.url)" />
          </div>
        </div>
        <div class="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-muted">
          <StateMark of="pull" :state="pull.state" :draft="pull.draft" pill />
          <I18nT :keypath="`forge.detail.into.${pull.state}`" tag="span" scope="global" class="min-w-0 leading-6">
            <template #author><span class="font-semibold text-text">{{ pull.author.name || pull.author.username }}</span></template>
            <template #target><span class="ref selectable">{{ pull.targetBranch }}</span></template>
            <template #source><span class="ref selectable">{{ pull.sourceBranch }}</span></template>
          </I18nT>
        </div>
        <ActionError v-if="acting.error.value" class="mt-2" :error="acting.error.value" />
      </header>
      <SegmentedTabs v-model="current" class="mx-6 shrink-0 @max-2xl:mx-4" line :items="views" :label="t('forge.detail.parts')" />
      <div v-if="current === 'talk'" class="min-h-0 flex-1 overflow-y-auto px-6 pb-8 pt-4 @max-2xl:px-4">
        <div class="grid max-w-[1120px] gap-x-8 gap-y-6 @4xl:grid-cols-[minmax(0,1fr)_232px]">
          <div class="min-w-0">
            <ul class="timeline">
              <TimelineItem :name="pull.author.name || pull.author.username"><CommentCard :author="pull.author" :at="pull.createdAt" :body="detail.body" first owner /></TimelineItem>
              <li v-if="hasHistory" class="relative @2xl:pl-11"><UiCheck v-model="history" class="w-fit rounded-full bg-bg py-0.5 pr-3 text-xs text-muted" :label="t('forge.detail.history')" /></li>
              <ThreadView v-for="x in threads" :key="x.id" v-model:draft="drafts[x.id]" timeline :owner="pull.author.username" :thread="x" :can-resolve="!!able?.resolveThreads" :act="act" />
              <MergeBox v-if="pull.state === 'open'" :detail="detail" @pipeline="view = 'pipeline'"><PullActions part="merge" :work="acting" :kind="account.kind" :able="able" :detail="detail" :act="act" /></MergeBox>
            </ul>
            <CommentBox v-model="comment" class="mt-5 @2xl:pl-11" :label="t('forge.thread.newComment')" :button="t('forge.thread.comment')" :send="(body) => act({ type: 'comment', body })" />
          </div>
          <aside><PullSide :detail="detail" /></aside>
        </div>
      </div>
      <div v-else-if="current === 'changes'" class="min-h-0 flex-1"><DiffView v-model:drafts="drafts" :account-id="account.id" :pull="pull.reference" :url="pull.url" :head-sha="pull.headSha" :threads="data?.threads ?? []" :can-resolve="!!able?.resolveThreads" :act="act" /></div>
      <div v-else-if="detail.pipeline" class="min-h-0 flex-1"><PipelineView class="pt-2" :account-id="account.id" :able="able" :pipeline="detail.pipeline" :visible="shown" @changed="load()" /></div>
    </template>
  </div>
</template>
