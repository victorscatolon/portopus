import { toHex } from "./encode";

export const ID_KINDS = ["uuid4", "uuid7", "ulid"] as const;
export type IdKind = (typeof ID_KINDS)[number];

const CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
/** The time comes first in both UUID v7 and ULID, so that they sort by when they were made. */
function stamped(now: number): Uint8Array {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  for (let i = 5, rest = now; i >= 0; i--, rest = Math.floor(rest / 256)) bytes[i] = rest % 256;
  return bytes;
}
export function makeId(kind: IdKind, now = Date.now()): string {
  if (kind === "uuid4") return crypto.randomUUID();
  const bytes = stamped(now);
  if (kind === "ulid") {
    let value = BigInt(`0x${toHex(bytes)}`);
    let out = "";
    for (let i = 0; i < 26; i++, value >>= 5n) out = CROCKFORD[Number(value & 31n)] + out;
    return out;
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x70;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return toHex(bytes).replace(/^(.{8})(.{4})(.{4})(.{4})/, "$1-$2-$3-$4-");
}
