import { formatJson } from "@/lib/api/format";

/** The numbers and the order of the keys stay as they came. */
export function reshape(text: string, small: boolean): { text: string } | { error: string } | null {
  if (!text.trim()) return null;
  try {
    JSON.parse(text);
  } catch (e) {
    return { error: (e as Error).message };
  }
  return { text: small ? text.replace(/("(?:[^"\\]|\\.)*")|\s+/g, "$1") : (formatJson(text) ?? text) };
}
