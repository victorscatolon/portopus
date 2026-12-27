/** The colours made for labels, people and kinds, in every theme. */
export const TAGS = ["slate", "blue", "cyan", "green", "olive", "pink", "indigo"] as const;
/** Always the same one for the same name. */
export function tagOf(name: string): string {
  let sum = 0;
  for (const c of name) sum = (sum * 31 + (c.codePointAt(0) ?? 0)) >>> 0;
  return `var(--tag-${TAGS[sum % TAGS.length]})`;
}
