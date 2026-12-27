import { useContainers } from "@/stores/containers";
import type { SingletonKind } from "./layout";
import { isAndroid } from "./platform";

/**
 * Order of the pages in the rail and in the palette, by what they are for: the servers and how they are doing, the work
 * of the projects, what is kept to look up and reuse, and what opens the rest. `notes` is not a page: it switches the
 * side bar.
 */
export const NAV_GROUPS: { id: "servers" | "projects" | "library" | "access"; pages: (SingletonKind | "notes")[] }[] = [
  { id: "servers", pages: ["deck", "terminals", "containers", "tunnels", "dashboards"] },
  { id: "projects", pages: ["boards", "git", "apis"] },
  { id: "library", pages: ["notes", "snippets", "tools"] },
  { id: "access", pages: ["credentials", "identities"] },
];
/** About the app itself and who else uses it, always in sight at the bottom of the rail. */
export const NAV_SYSTEM: SingletonKind[] = ["agents", "sync", "settings"];
export const NAV_PAGES: SingletonKind[] = [...NAV_GROUPS.flatMap((g) => g.pages), ...NAV_SYSTEM].filter((k) => k !== "notes");
/** Pages that only make sense with something found on the computer or on a host. */
export const pageAvailable = (kind: SingletonKind | "notes") => (kind !== "containers" || useContainers().available) && (kind !== "agents" || !isAndroid);
