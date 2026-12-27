import { Binary, Braces, Clock, Fingerprint, Hash, KeyRound, Link2, Ticket } from "@lucide/vue";
import { defineAsyncComponent, ref, type Component } from "vue";
import { useTabs } from "@/stores/tabs";

/** Everything here works on this computer: nothing typed in a tool is sent or saved. */
export const TOOLS = {
  password: { icon: KeyRound, view: defineAsyncComponent(() => import("@/components/tools/PasswordTool.vue")) as Component },
  jwt: { icon: Ticket, view: defineAsyncComponent(() => import("@/components/tools/JwtTool.vue")) as Component },
  url: { icon: Link2, view: defineAsyncComponent(() => import("@/components/tools/UrlTool.vue")) as Component },
  json: { icon: Braces, view: defineAsyncComponent(() => import("@/components/tools/JsonTool.vue")) as Component },
  encode: { icon: Binary, view: defineAsyncComponent(() => import("@/components/tools/EncodeTool.vue")) as Component },
  hash: { icon: Hash, view: defineAsyncComponent(() => import("@/components/tools/HashTool.vue")) as Component },
  id: { icon: Fingerprint, view: defineAsyncComponent(() => import("@/components/tools/IdTool.vue")) as Component },
  time: { icon: Clock, view: defineAsyncComponent(() => import("@/components/tools/TimeTool.vue")) as Component },
} satisfies Record<string, { icon: Component; view: Component }>;
export type ToolId = keyof typeof TOOLS;
export const TOOL_IDS = Object.keys(TOOLS) as ToolId[];

export const currentTool = ref<ToolId>("password");
export function openTool(id: ToolId) {
  currentTool.value = id;
  useTabs().openSingleton("tools");
}
