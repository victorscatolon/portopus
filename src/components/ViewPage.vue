<script setup lang="ts">
/**
 * Layout of every page: a tool bar with what the page is (or its search) on the left and the actions on
 * the right, and the content below. An empty page has only the empty state, which carries the actions.
 */
withDefaults(defineProps<{
  title: string;
  /** Said in the tool bar when there is no `start`. */
  body?: string;
  /** `text` keeps forms and settings in a readable column; lists use the whole width, like the tool bar. */
  layout?: "list" | "text";
  /** The content scrolls by itself and goes up to the edges. */
  flush?: boolean;
  empty?: boolean;
  /** The title is seen, over the tool bar. */
  heading?: boolean;
  /** There is a pane header above, which already leaves some air. */
  under?: boolean;
}>(), { body: undefined, layout: "list" });
</script>
<template>
  <div class="@container group/page flex h-full min-h-0 flex-col" :data-heading="heading || undefined">
    <div v-if="heading && !empty" class="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 px-6 @max-2xl:px-4" :class="under ? 'pt-1' : 'pt-5'">
      <h1 class="min-w-0 flex-1 truncate font-display text-title">{{ title }}</h1>
      <slot name="actions" />
    </div>
    <!-- The pane header already shows the title; here it is only for screen readers. -->
    <h1 v-else class="sr-only">{{ title }}</h1>
    <div v-if="empty" class="min-h-0 flex-1 overflow-y-auto"><slot name="empty" /></div>
    <template v-else>
      <header v-if="body || $slots.start || (!heading && $slots.actions)" class="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2" :class="heading ? 'px-6 pb-1 pt-3 @max-2xl:px-4' : 'min-h-[45px] border-b border-line px-4 py-2'">
        <slot name="start"><p class="min-w-60 max-w-[110ch] flex-1 text-pretty text-muted">{{ body }}</p></slot>
        <div v-if="!heading && $slots.actions" class="ml-auto flex flex-wrap items-center gap-2"><slot name="actions" /></div>
      </header>
      <slot v-if="flush" />
      <div v-else class="min-h-0 flex-1 overflow-y-auto">
        <div class="pb-12 pt-4" :class="[heading ? 'px-6 @max-2xl:px-4' : 'px-4', layout === 'text' && (heading ? 'max-w-[808px]' : 'mx-auto max-w-[760px]')]"><slot /></div>
      </div>
    </template>
  </div>
</template>
