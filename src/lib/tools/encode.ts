export const ENCODINGS = ["base64", "base64url", "url", "hex"] as const;
export type Encoding = (typeof ENCODINGS)[number];

export const toHex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}
/** Takes both alphabets, with or without the padding. Throws if it is neither. */
export function fromBase64(text: string): Uint8Array<ArrayBuffer> {
  const plain = text.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "");
  return Uint8Array.from(atob(plain), (c) => c.charCodeAt(0));
}
function fromHex(text: string): Uint8Array {
  const digits = text.replace(/0x|[\s:,]/gi, "");
  if (digits.length % 2 || /[^\da-f]/i.test(digits)) throw new Error("not hexadecimal");
  return Uint8Array.from(digits.match(/../g) ?? [], (pair) => parseInt(pair, 16));
}
/** Throws if the bytes are not text. */
export const asText = (bytes: Uint8Array) => new TextDecoder("utf-8", { fatal: true }).decode(bytes);

export function encode(text: string, as: Encoding): string {
  if (as === "url") return encodeURIComponent(text);
  const bytes = new TextEncoder().encode(text);
  if (as === "hex") return toHex(bytes);
  const base64 = toBase64(bytes);
  return as === "base64" ? base64 : base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
/** `null` when the text is not in that format, or does not hold text. */
export function decode(text: string, from: Encoding): string | null {
  try {
    if (from === "url") return decodeURIComponent(text.replace(/\+/g, " "));
    return asText(from === "hex" ? fromHex(text) : fromBase64(text));
  } catch {
    return null;
  }
}
